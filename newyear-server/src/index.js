// The live server for the New Year's village.
//
// It only passes small messages between phones. Each private link has its own Village object,
// and nothing is stored after the last person leaves.
import { DurableObject } from 'cloudflare:workers';

const MAX_PEOPLE = 30;       // in one village
const EDGE = 23;             // how far from the tree anyone can walk
const LOOKS = 4;             // elf characters on the page
const EMOTES = ['wave', 'dance', 'heart', 'firework'];
const QUIET_MS = 75_000;     // a phone that has not been heard from for this long has gone
const SWEEP_MS = 45_000;
const CLOSE = { replaced: 4001, full: 4002, bad: 4003, gone: 4004 };

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/') return new Response('The village server is running.');
    const code = pathname.match(/^\/v\/([A-Za-z0-9]{12,40})$/)?.[1];
    if (!code) return new Response('Not found', { status: 404 });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    if (!allowed(request.headers.get('Origin'), env)) return new Response('Not allowed', { status: 403 });
    return env.VILLAGE.get(env.VILLAGE.idFromName(code)).fetch(request);
  },
};

function allowed(origin, env) {
  if (!origin) return false;
  if (env.ALLOWED_ORIGINS.split(',').map(s => s.trim()).includes(origin)) return true;
  return !!env.ALLOW_LOCAL && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

const num = (v, limit) => (Number.isFinite(v) ? Math.round(Math.min(limit, Math.max(-limit, v)) * 100) / 100 : 0);

function place(x, z) {
  x = num(x, EDGE);
  z = num(z, EDGE);
  const d = Math.hypot(x, z);
  return d > EDGE ? [num(x * EDGE / d, EDGE), num(z * EDGE / d, EDGE)] : [x, z];
}

function cleanName(v) {
  const s = String(v ?? '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim();
  return [...s].slice(0, 16).join('') || 'Elf';
}

export class Village extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.budget = new Map(); // message allowance per socket; starting again after a sleep is harmless
    // Answered without waking the object, so an idle village costs nothing.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ seen: Date.now() });
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + SWEEP_MS);
    return new Response(null, { status: 101, webSocket: client });
  }

  // Everyone who has said hello, as [socket, person].
  people(except) {
    const list = [];
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except || ws.readyState !== WebSocket.OPEN) continue;
      const p = ws.deserializeAttachment();
      if (p?.id) list.push([ws, p]);
    }
    return list;
  }

  tell(message, except) {
    const text = JSON.stringify(message);
    for (const [ws] of this.people(except)) {
      try { ws.send(text); } catch { /* it is closing; its close event tidies up */ }
    }
  }

  spend(ws) {
    const now = Date.now();
    const b = this.budget.get(ws) ?? { left: 40, at: now };
    b.left = Math.min(40, b.left + (now - b.at) * 0.02) - 1; // 20 a second, with room for a burst
    b.at = now;
    this.budget.set(ws, b);
    return b.left;
  }

  webSocketMessage(ws, data) {
    const left = this.spend(ws);
    if (left < -200) return this.drop(ws, CLOSE.bad, 'Too many messages');
    if (left < 0) return;
    if (typeof data !== 'string' || data.length > 300) return;
    let m;
    try { m = JSON.parse(data); } catch { return; }
    const me = ws.deserializeAttachment();

    if (!me?.id) {
      if (m?.t === 'hi') this.hello(ws, m);
      return;
    }
    if (!Array.isArray(m)) return;
    if (m[0] === 'm') {
      const [x, z] = place(m[1], m[2]);
      Object.assign(me, { x, z, r: num(m[3], 7), seen: Date.now() });
      ws.serializeAttachment(me);
      this.tell(['m', me.id, x, z, me.r], ws);
    } else if (m[0] === 'e' && EMOTES.includes(m[1])) {
      this.tell(['e', me.id, m[1], (m[2] >>> 0) % 65536], ws);
    }
  }

  hello(ws, m) {
    const key = /^[A-Za-z0-9]{16,40}$/.test(m.key) ? m.key : null;
    if (!key) return this.drop(ws, CLOSE.bad, 'Bad hello');
    // The same phone coming back after losing signal takes over its old place.
    const old = this.people(ws).find(([, p]) => p.key === key);
    if (old) {
      old[0].serializeAttachment({});
      this.drop(old[0], CLOSE.replaced, 'Opened again');
    } else if (this.people(ws).length >= MAX_PEOPLE) {
      return this.drop(ws, CLOSE.full, 'The village is full');
    }
    const [x, z] = place(m.x, m.z);
    const me = {
      id: old ? old[1].id : crypto.randomUUID().slice(0, 8),
      key, x, z,
      name: cleanName(m.name),
      look: Number.isInteger(m.look) && m.look >= 0 && m.look < LOOKS ? m.look : 0,
      r: num(m.r, 7),
      seen: Date.now(),
    };
    ws.serializeAttachment(me);
    ws.send(JSON.stringify({ t: 'in', id: me.id, name: me.name, now: Date.now(), who: this.people(ws).map(([, p]) => shown(p)) }));
    this.tell({ t: 'join', back: !!old, p: shown(me) }, ws);
  }

  webSocketClose(ws) { this.left(ws); }
  webSocketError(ws) { this.left(ws); }

  drop(ws, code, reason) {
    this.left(ws);
    try { ws.close(code, reason); } catch { /* already closed */ }
  }

  left(ws) {
    this.budget.delete(ws);
    const p = ws.deserializeAttachment();
    if (!p?.id) return;
    ws.serializeAttachment({});
    this.tell({ t: 'left', id: p.id }, ws);
  }

  // A phone that lost signal never says goodbye, so look for quiet ones now and then.
  async alarm() {
    const now = Date.now();
    for (const ws of this.ctx.getWebSockets()) {
      const ping = this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0;
      if (now - Math.max(ping, ws.deserializeAttachment()?.seen ?? 0) > QUIET_MS) this.drop(ws, CLOSE.gone, 'Lost touch');
    }
    if (this.ctx.getWebSockets().some(ws => ws.readyState === WebSocket.OPEN)) await this.ctx.storage.setAlarm(now + SWEEP_MS);
  }
}

// The key stays on the server: anyone who had it could take that person's place.
const shown = ({ id, name, look, x, z, r }) => ({ id, name, look, x, z, r });

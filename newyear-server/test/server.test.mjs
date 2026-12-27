// Run `npm run dev` in another terminal first, then `npm test`.
import assert from 'node:assert/strict';

const BASE = process.env.SERVER || 'ws://127.0.0.1:8787';
const letters = 'abcdefghijklmnopqrstuvwxyz0123456789';
const code = n => Array.from({ length: n }, () => letters[Math.random() * 36 | 0]).join('');
const wait = ms => new Promise(f => setTimeout(f, ms));

async function phone(room, hello = {}) {
  const ws = new WebSocket(`${BASE}/v/${room}`, { headers: { Origin: 'http://localhost:8000' } });
  const p = { ws, got: [], closed: null };
  ws.onmessage = e => p.got.push(e.data === 'pong' ? 'pong' : JSON.parse(e.data));
  ws.onclose = e => { p.closed = e.code; };
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('refused')); });
  p.send = m => ws.send(typeof m === 'string' ? m : JSON.stringify(m));
  p.key = hello.key || code(20);
  p.send({ t: 'hi', key: p.key, name: 'Elf', look: 0, x: 0, z: 6, r: 0, ...hello });
  await wait(150);
  p.in = p.got.find(m => m.t === 'in');
  p.last = f => p.got.filter(f).at(-1);
  return p;
}
const tests = {
  async 'two phones see each other join, move and wave'() {
    const room = code(16), a = await phone(room, { name: 'Charlie' }), b = await phone(room, { name: 'Grandma', look: 2, x: 3 });
    assert.equal(a.in.who.length, 0);
    assert.deepEqual(b.in.who.map(p => p.name), ['Charlie']);
    assert.equal(a.last(m => m.t === 'join').p.name, 'Grandma');
    b.send(['m', 4.123, 5, 1.5]); b.send(['e', 'wave', 7]); b.send('ping'); await wait(150);
    assert.deepEqual(a.last(m => m[0] === 'm'), ['m', b.in.id, 4.12, 5, 1.5]);
    assert.deepEqual(a.last(m => m[0] === 'e'), ['e', b.in.id, 'wave', 7]);
    assert.ok(b.got.includes('pong'));
    b.ws.close(); await wait(200);
    assert.equal(a.last(m => m.t === 'left').id, b.in.id);
    a.ws.close();
  },
  async 'keys are never shown to other people'() {
    const room = code(16), a = await phone(room), b = await phone(room); await wait(50);
    assert.ok(!JSON.stringify(a.got).includes(b.key) && !JSON.stringify(b.got).includes(a.key));
    a.ws.close(); b.ws.close();
  },
  async 'different links are different villages'() {
    const a = await phone(code(16)), b = await phone(code(16));
    assert.equal(a.in.who.length + b.in.who.length, 0);
    assert.ok(!a.got.some(m => m.t === 'join'));
    a.ws.close(); b.ws.close();
  },
  async 'a phone that comes back replaces itself'() {
    const room = code(16), a = await phone(room), b = await phone(room), b2 = await phone(room, { key: b.key, x: 9 });
    assert.equal(b.closed, 4001);
    assert.equal(b2.in.id, b.in.id);
    assert.equal(b2.in.who.length, 1);
    assert.ok(!a.got.some(m => m.t === 'left'));
    a.ws.close(); b2.ws.close();
  },
  async 'a phone that left can come back'() {
    const room = code(16), a = await phone(room), b = await phone(room);
    b.ws.close(); await wait(200);
    const b2 = await phone(room, { key: b.key });
    assert.equal(b2.in.who.length, 1);
    assert.equal(a.last(m => m.t).t, 'join');
    a.ws.close(); b2.ws.close();
  },
  async 'bad input is cleaned or ignored'() {
    const room = code(16), a = await phone(room), b = await phone(room, { name: '  \u202e<b>A very long name here</b>\n', look: 99, x: 1e9, z: null });
    const p = a.last(m => m.t === 'join').p;
    assert.equal(p.look, 0); assert.equal(p.x, 23); assert.equal(p.z, 0);
    assert.ok([...p.name].length <= 16 && !/[\n\u202e]/.test(p.name));
    const n = a.got.length;
    for (const m of ['{', '[]', 'null', '7', ['e', 'nasty'], ['chat', 'hi'], 'x'.repeat(400)]) b.send(m);
    await wait(150);
    assert.equal(a.got.length, n);
    b.send(['m', 'a', {}, null]); await wait(100);
    assert.deepEqual(a.last(m => m[0] === 'm').slice(2), [0, 0, 0]);
    a.ws.close(); b.ws.close();
  },
  async 'flooding is cut off'() {
    const room = code(16), a = await phone(room), b = await phone(room);
    for (let i = 0; i < 400; i++) b.send(['m', 1, 1, 0]);
    await wait(500);
    assert.ok(a.got.filter(m => m[0] === 'm').length < 80);
    assert.equal(b.closed, 4003);
    a.ws.close();
  },
  async 'a village holds 30 people'() {
    const room = code(16), all = [];
    for (let i = 0; i < 30; i++) all.push(await phone(room));
    assert.equal(all.at(-1).in.who.length, 29);
    const extra = await phone(room);
    assert.equal(extra.closed, 4002);
    all.forEach(p => p.ws.close());
  },
  async 'other sites and bad links are refused'() {
    const h = (o, path) => fetch(BASE.replace('ws', 'http') + path, { headers: { Origin: o } }).then(r => r.status);
    assert.equal(await h('http://localhost:8000', '/v/short'), 404);
    assert.equal(await h('http://localhost:8000', '/v/' + code(16)), 426);
    await assert.rejects(new Promise((ok, no) => {
      const ws = new WebSocket(`${BASE}/v/${code(16)}`, { headers: { Origin: 'https://example.com' } });
      ws.onopen = ok; ws.onerror = () => no(new Error('refused'));
    }));
  },
};
let bad = 0;
for (const [name, f] of Object.entries(tests)) {
  try { await f(); console.log('ok   ' + name); } catch (e) { bad++; console.log('FAIL ' + name + '\n', e.message); }
}
process.exit(bad ? 1 : 0);

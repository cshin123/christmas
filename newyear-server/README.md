# Live server for the New Year's village

Passes small messages (who joined, where they are, waves and fireworks) between phones in the same village. It keeps nothing after people leave. The page is in [`../newyear`](../newyear).

## Put it online

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cshin123/christmas/tree/main/newyear-server)

If you import the whole repository in Cloudflare instead, set the project name to `newyear-village` and the deploy command to `npx wrangler deploy -c newyear-server/wrangler.jsonc`.

Then put the address Cloudflare gives you into `newyear/config.js`, with `wss://` in place of `https://`.

## Try it on a computer

```
npm install
npm run dev     # the server, on port 8787
npm test        # in a second terminal
```

Serve the repository's top folder on another port and open `http://localhost:8000/newyear/?server=ws://127.0.0.1:8787` in two windows, with the same `#code` at the end of both.

# Hearing rehabilitation API

This repository contains a static GitHub Pages front end and a Cloudflare Worker API.

## Deploy the API

```bash
cd github-pages
npx wrangler login
npx wrangler secret put DEEPSEEK_API_KEY
npx wrangler deploy
```

After deployment, replace `YOUR-WORKER.workers.dev` in `index.html` with the Worker URL, commit, and push to `main`.

The DeepSeek key is stored only as a Worker secret. Never put it in `index.html`.

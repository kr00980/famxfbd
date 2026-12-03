# famxfb

Premium Facebook Reels downloader, ready for Netlify.

## Deploy

**Option A – Git (recommended)**
1. Push this folder to a GitHub repo.
2. Netlify → Add new site → Import from Git → pick the repo.
3. Leave build command empty. Publish directory `public`, functions directory `netlify/functions` (already set in `netlify.toml`).

**Option B – Netlify CLI**
```
npm i -g netlify-cli
netlify deploy --prod
```

> Drag-and-drop of a bare folder in the Netlify dashboard does NOT deploy serverless functions.
> Use Git or the CLI so `/api/info` and `/api/file` work.

## Structure
- `public/index.html` – the whole frontend
- `netlify/functions/info.mjs` – reads a public reel page and returns the video URLs
- `netlify/functions/file.mjs` – streams the video back as a file download

## Notes
- Only public reels work.
- Facebook changes its page markup often; if downloads stop working, update the patterns in `extract()` inside `info.mjs`.
- Download only content you own or have permission to save.

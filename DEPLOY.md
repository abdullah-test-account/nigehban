# Deploying MeraHaq to Vercel

Verified 2026-12-07: `npm run build` passes cleanly after the dashboard chart fix — 23/23 routes generated, no errors. The app is frontend-only, so deployment needs no environment variables, no API keys, no database and no backend.

## Option A — GitHub import (recommended, ~5 minutes)

1. Create an empty GitHub repository (e.g. `merahaq`).
2. From this folder, push the code:
   ```bash
   git init
   git add .
   git commit -m "MeraHaq — complete frontend"
   git branch -M main
   git remote add origin https://github.com/<your-username>/merahaq.git
   git push -u origin main
   ```
   (`.gitignore` already excludes `node_modules`, `.next` and `out`.)
3. In Vercel: **Add New → Project → Import** the GitHub repo.
4. Framework preset: **Next.js** (auto-detected). Build command `npm run build`, output directory default. Leave environment variables empty.
5. Deploy. You get a public URL like `https://merahaq.vercel.app` (free Hobby tier).

## Option B — Vercel CLI (no GitHub needed)

```bash
npm i -g vercel
vercel login        # sign in with your Vercel account in the browser
vercel --prod       # answer the prompts; accept the detected Next.js defaults
```

## Notes

- Demo data lives in each visitor's browser localStorage, so nothing is shared between users — that is by design for this frontend-only demo.
- The chart fix (Recharts `isAnimationActive={false}` on both dashboard bars) is already in `app/app/page.tsx`, so the weekly chart renders on first paint.
- If you deploy under a custom domain later, no code change is needed.

# Deploying MeraHaq to Vercel

Verified 2026-12-07: `npm run build` passes cleanly — 23/23 routes generated, no errors, all prerendered as static content. The app is frontend-only, so deployment needs no environment variables, no API keys, no database and no backend. No secrets in the code (no `.env` files; the only "password" strings are mock sign-in form labels).

## Phone verification — read this before signing up

Vercel signup with email, Google or GitHub usually needs only an email code — but Vercel sometimes asks for a phone number anyway, depending on its fraud checks, even on GitHub/Google sign-in. A public "temp number" from the internet will **not** work: those numbers are shared, Vercel usually refuses them, and accounts verified that way get flagged and locked. Do not use one.

If Vercel does ask for a phone number and you have none to give, do **not** switch to Netlify as a first fallback: Netlify's fraud checks frequently flag new free accounts and demand ID verification via Stripe (upload a government ID) or a paid Pro plan instead. That is a bigger barrier than a phone number. The better fallback is **Cloudflare Pages** (free, email/GitHub signup, listed as no card and no SMS), which can host this app from the same GitHub repo with the Next.js preset.

## Option A — GitHub import (recommended, ~5 minutes)

The code is already committed locally (one commit, "MeraHaq — complete bilingual frontend", including the bilingual work, responsive fixes and the Run simulation button fix) — there is no remote yet, so skip `git init` / `git add` / `git commit`:

1. Create an empty GitHub repository (e.g. `merahaq`).
2. From this folder, point the local repo at it and push:
   ```bash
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

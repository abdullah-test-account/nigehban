# Nigehban

Nigehban (نگہبان) is a frontend-only web application that helps people understand Pakistani law in plain words. It answers legal questions, checks text for suspicious AI instructions, analyses legal documents, generates legal drafts, and verifies legal answers. Everything runs in the browser with demo data. There is no backend, no database, and no account needed. The content is general legal information, not legal advice.

## How to run this app on your machine

You need Node.js 18 or newer installed. Check with `node --version`.

```bash
git clone https://github.com/abdullah-test-account/nigehban.git
cd nigehban
npm install
npm run dev
```

Then open http://localhost:3000 in your browser.

To make a production build instead:

```bash
npm run build
```

## How to update your local copy for new changes

Whenever new changes are pushed to GitHub, run these commands from inside the project folder to get them:

```bash
cd nigehban
git pull origin main
npm install
npm run dev
```

`git pull` downloads the latest code. `npm install` is needed only when dependencies have changed, but running it every time is safe.

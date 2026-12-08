# Nigehban

Nigehban (نگہبان) is a frontend-only web application that helps people understand Pakistani law in plain words. It answers legal questions, checks text for suspicious AI instructions, analyses legal documents, generates legal drafts, and verifies legal answers. Everything runs in the browser with demo data. There is no backend, no database, and no account needed. The content is general legal information, not legal advice.

## How to run this app on your machine

You need Node.js 18 or newer installed. Check with `node --version`.

```bash
git clone https://github.com/abdullah-test-account/nigehban.git
```

This downloads a copy of the code from GitHub onto your computer.

```bash
cd nigehban
```

This moves you into the project folder you just downloaded.

```bash
npm install
```

This downloads and installs the libraries the app needs to run.

```bash
npm run dev
```

This starts the app on your computer for testing and development.

Then open http://localhost:3000 in your browser.

To make a production build instead:

```bash
npm run build
```

This creates the finished, optimised version of the app, ready to put online.

## How to update your local copy for new changes

Whenever new changes are pushed to GitHub, run these commands from inside the project folder to get them:

```bash
cd nigehban
```

This moves you into the project folder.

```bash
git pull origin main
```

This downloads the newest changes from GitHub into your local copy.

```bash
npm install
```

This installs any new libraries the update needs. Running it every time is safe.

```bash
npm run dev
```

This starts the app again, now with the latest code.

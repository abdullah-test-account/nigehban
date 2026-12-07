# MeraHaq — Multi-Agent RAG-Based Legal Assistance System

A complete, frontend-only Next.js platform for AI-powered legal assistance focused on Pakistani law, with prompt injection detection and AI security.

**Tagline:** Pakistan's AI legal assistant, verified and secured.

## How to run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
```

No API keys, no backend, no accounts required. All data is stored in the browser's localStorage.

## Routes

### Public
| Route | Page |
|---|---|
| `/` | Landing page — hero, app preview, features, workflow, security, FAQ |
| `/about` | About the platform |
| `/features` | Full feature list |
| `/how-it-works` | Six-step pipeline explainer |
| `/resources` | Public legal resource browser |
| `/contact` | Contact & support (validated form) |
| `/auth/sign-in`, `/auth/sign-up` | Mock auth — sets a local session, redirects to `/app` |

### Application (`/app` shell: sidebar, header, global search, notifications, user menu)
| Route | Feature |
|---|---|
| `/app` | Dashboard — stats, activity chart, security overview, recent items |
| `/app/ask` | RAG legal Q&A — conversations (search/rename/delete), simulated agent pipeline, structured answers with provisions, sources, Urdu RTL view |
| `/app/security` | Prompt injection detection — tester, deterministic rules, risk gauge, history, event drawer |
| `/app/agents` | Multi-agent architecture — interactive flow visualisation, task simulation, execution logs |
| `/app/documents` | Document analysis — drag-and-drop upload, sample docs, split preview/analysis |
| `/app/generate` | Document generation — 6 templates, validated multi-step form, review, editable draft, download |
| `/app/verify` | Answer verification — claim-level Supported/Partial/Unsupported/Review report |
| `/app/library` | Legal library — 12 Acts/codes, search, category filters, bookmarks, section drawer |
| `/app/saved` | Saved answers, bookmarks, drafts, documents |
| `/app/history` | Chronological activity record with search/filter/sort |
| `/app/notifications` | Notification centre with filters and read/delete |
| `/app/settings` | Profile, language, dark mode, notification prefs, clear-all-data |

## Architecture

```
app/            Next.js App Router routes (public + /app shell)
components/     AppShell, MarketingNav, AnswerCard, AuthForm, ui/ (button, input, card, badge, toast, ...)
lib/            data.ts (mock corpus), mock.ts (detection rules, verification), store.ts (localStorage), types.ts, utils.ts
docs/           RESEARCH.md — 30 design resources studied
```

## Tech
Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, lucide-react, framer-motion, recharts. Hand-rolled shadcn-style UI primitives (no CLI dependency).

## Demo nature
All answers, analyses, detections and verifications are simulated in the browser with realistic mock data and deterministic rules. Content is general legal information, not legal advice, and is labelled as such throughout.

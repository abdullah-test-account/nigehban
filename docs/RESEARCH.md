# Design Research — MeraHaq

Research conducted December 2026. Inspiration only — no layouts, branding or assets were copied.

## 1. Legal technology platforms
1. **LexisNexis** (lexisnexis.com) — dense research UI, left result filters, citation-first answer layout, restrained navy palette.
2. **Westlaw / Thomson Reuters** (thomsonreuters.com) — search-centric legal research, KeyCite-style status flags, document reading panes.
3. **Bloomberg Law** (bloomberglaw.com) — news + research dashboard, compact tables, strong typography hierarchy.
4. **Harvey AI** (harvey.ai) — AI legal assistant; minimal workspace, chat with structured output, muted enterprise palette.
5. **Casetext / CoCounsel** (casetext.com) — legal AI research, parallel drafting, citation panel beside the answer.
6. **vLex** (vlex.com) — global legal research, faceted search, document viewer with highlighted sections.
7. **Clio** (clio.com) — legal practice management dashboard: matter lists, calendars, clean SaaS cards, blue-grey system.
8. **LawDepot** (lawdepot.com) — document generation wizard: step-by-step forms, review screen, formatted output.
9. **Rocket Lawyer** (rocketlawyer.com) — consumer legal documents, guided questionnaires, plain-language explanations.
10. **Pakistan Law Site** (pakistanlawsite.com) — the reference corpus of Pakistani statutes; dense, text-first, section navigation.
11. **Punjab Laws** (punjablaws.gov.pk) — provincial legislation portal; category browsing and Act-level detail pages.
12. **SECP** (secp.gov.pk) — regulator site; formal institutional tone, document library structure.
13. **FIA Cybercrime** (fia.gov.pk) — cybercrime reporting flow; alert-style notices, complaint categories.
14. **NADRA** (nadra.gov.pk) — citizen services portal; form-first workflows, status tracking.

## 2. AI applications
15. **Medlaw / medical-legal research tools** — structured clinical-legal answers with source panels (pattern reference).
16. **ClauseOS** — contract analysis UI; clause-level risk flags, split document/analysis layout.

## 3. Enterprise SaaS dashboards
17. **Linear** (linear.app) — restrained dark sidebar, keyboard-first lists, subtle borders, no decorative gradients.
18. **Vercel dashboard** (vercel.com) — minimal metrics, deployment timelines, status dots, compact tables.
19. **Notion** (notion.com) — sidebar + page hierarchy, quiet typography, strong information density without clutter.
20. **Stripe Dashboard** (stripe.com) — data-dense tables, clear status badges, restrained colour, excellent empty states.
21. **PostHog** (posthog.com) — analytics with meaningful charts, event timelines, filter bars.

## 4. Security & monitoring platforms
22. **Netskope AI Guardrails** — AI security dashboards; risk gauges, blocked/allowed verdicts, event tables.
23. **SecureVector** — threat detection UI; severity classification, event detail drawers, history tables.
24. **ClawMoat** — security monitoring; log streams, risk scores, alert triage patterns.

## 5. Design inspiration & systems
25. **Dribbble** (dribbble.com) — KAYAN contract dashboard shot: split document review layout, clause risk chips.
26. **Awwwards** (awwwards.com) — award-winning SaaS sites; restraint, typography-first hero sections.
27. **Mobbin** (mobbin.com) — mobile app flows; bottom navigation, stacked responsive patterns.
28. **SaaSFrame / Page Flows** — SaaS onboarding and dashboard flows; multi-step wizards, review screens.
29. **shadcn/ui** (ui.shadcn.com) — component primitives: buttons, dialogs, badges, tables; neutral design tokens.
30. **Tailwind CSS** (tailwindcss.com) — utility-first design tokens; spacing, radius and shadow scales used here.

## Design decisions taken from research
- **Palette:** deep navy (#0B1F3A) + white + slate neutrals, emerald (#0E7C6B) for primary actions, amber for warnings, red for threats. No gradients, no glassmorphism.
- **Typography:** Fraunces (display serif) for headings + Inter for UI — editorial, legal-document feel.
- **Layout:** left sidebar app shell; tables for records; timelines for history; split preview/analysis for documents; structured sections (not chat bubbles) for legal answers.
- **Interaction:** every control has a working result; destructive actions confirm; toasts confirm; localStorage persists state.

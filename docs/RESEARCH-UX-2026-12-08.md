# MeraHaq — Fresh UX Research (2026-12-08)

Fresh design research for the MeraHaq legal-tech app (`~/workspace/legal-ai-platform`):
Next.js 14 + TypeScript + Tailwind, navy `#0B1F3A` / emerald `#0E7C6B`, 23 routes,
EN/UR i18n with RTL, frontend-only mock data.

**Scope:** 32 NEW resources, all opened and read on 2026-12-08 via `browser.search` /
`browser.open`. None of them is from the original `docs/RESEARCH.md` list — no LexisNexis,
Westlaw, Bloomberg Law, Harvey AI, Casetext, vLex, Clio, LawDepot, Rocket Lawyer,
Pakistan Law Site, Punjab Laws, SECP, FIA Cybercrime, NADRA, Medlaw, ClauseOS, Linear,
Vercel dashboard, Notion, Stripe, PostHog, Netskope, SecureVector, ClawMoat, Dribbble
KAYAN, generic Awwwards, generic Mobbin, generic SaaSFrame/Page Flows, shadcn/ui or
Tailwind. Where a gallery/platform name recurs (Mobbin, Dribbble, Awwwards, SaaSFrame,
Page Flows), only a *new specific page / shot / flow / article* is used — never the
original entry.

**How to use this file:** inspiration only. Do not copy layouts, branding, copy or
assets from any resource below. Take the *pattern*, rebuild it in MeraHaq's own navy /
emerald / Fraunces + Inter system, in EN and Urdu, responsive at 390 / 768 / 1024.

---

## 1. Luminance — AI contract review

- **URL:** https://www.layer3labs.io/guides/luminance-explained
- **What it is:** AI contract review and negotiation platform. Reviews a contract
  against a playbook with a traffic-light result (red / amber / green), runs a
  "Panel of Judges" multi-model vote on hard calls, and its Autopilot negotiates
  routine NDAs with human review. Contract intelligence lets you query a whole
  repository, not one document.
- **What to take for MeraHaq:** the **traffic-light verdict** for the Verify page —
  a clause is red / amber / green against the playbook, never a bare paragraph of
  prose. Add a **confidence / second-opinion line** ("2 of 3 models agree") to the
  Ask and Verify answers, and a **repository-level question** on Documents ("find
  every document with a termination clause under 30 days") instead of only
  per-document analysis. Autopilot's shape — AI drafts, human approves — is the
  model for Generate: never present a generated draft as final.

## 2. Ironclad — contract lifecycle management

- **URL:** https://legal.ironcladapp.com/fy2026-product-descriptions
- **What it is:** Enterprise CLM. Turn Tracking shows whose turn it is and where
  agreements stall; Insights charts drill down to the underlying workflows;
  a no-code Workflow Designer lets you preview and test before publishing;
  Contract Dashboard + Activity Feed, an Obligations Dashboard, AI-suggested
  metadata properties, and Conversational Search with inline snippets.
- **What to take for MeraHaq:** **"Whose turn is it?"** — the Documents and Agents
  pages should always name the next actor and the waiting time, not just a status
  pill. The **Obligations Dashboard** maps directly onto a MeraHaq "deadlines &
  renewals" strip on the Dashboard. And the **preview-before-publish** rule:
  every Generate output gets a preview step before it is saved or shared.

## 3. Juro — contract dashboards

- **URL:** https://juro.com/learn/contract-dashboard
- **What it is:** Contract platform whose dashboards are separate custom "table
  views" per contract type, owner or client, plus a kanban lifecycle view,
  analytics on turnaround time and template use, structured smart fields pulled
  automatically into dashboards, CSV export, and self-serve visibility for
  non-legal teams.
- **What to take for MeraHaq:** **one dashboard per job, not one dashboard for
  everything.** Library should offer saved views ("All Acts", "My saved Acts",
  "Recently verified") and Documents a kanban lifecycle (Draft → In review →
  Verified → Signed). **Turnaround analytics** (median days from upload to
  verified) belong on the Dashboard as a small stat, and smart fields extracted
  from a document should auto-fill its table row.

## 4. Spellbook — AI inside Microsoft Word

- **URL:** https://www.aiforlegalresearch.com/tools/spellbook
- **What it is:** Contract AI as a Word add-in. The AI lives as a sidebar inside
  the document the user already works in (zero workflow disruption); risk is
  organised by level (high / medium / low) and by section; playbook pass/fail;
  redlines appear as tracked changes to approve, edit or reject one by one;
  clauses can be drafted from a plain-language description.
- **What to take for MeraHaq:** **meet the user inside the document.** On the
  Documents detail view, analysis should sit in a side panel next to the text,
  not on a separate screen. **Risk grouped by level, then by section**, with
  each suggested change as an individual approve / edit / reject action —
  this is the interaction model for Verify. Drafting from a description is the
  Generate form's ideal input: one plain-language box, not ten fields.

## 5. Robin AI — contract review, drafting, negotiation

- **URL:** https://www.layer3labs.io/guides/robin-ai-explained
- **What it is:** Contract-focused legal AI organised into four product families —
  Query, Reports, Review, Draft — covering a contract from first look to
  post-signature tracking. Redlines are suggested from the organisation's own
  playbook; clause-level review carries configurable risk scores; obligation
  tracking covers deadlines and renewals; an Agent mode runs multi-step review
  and routing; audit logs are exportable. (Note: the company restructured in
  late 2025 and its managed-services division was acquired by Scissero — a
  reminder to verify vendor status before citing a product.)
- **What to take for MeraHaq:** the **four-family organisation (Query / Reports /
  Review / Draft)** is a cleaner top-level map for MeraHaq's Ask / Documents /
  Verify / Generate than a flat feature list — consider grouping the sidebar
  this way. **Clause-level risk scores** (a number, not just a colour) make
  Verify results comparable across documents, and **obligation tracking after
  signing** justifies a "what happens next" section on every generated document.

## 6. Kira Systems (Litera) — AI contract intelligence

- **URL:** https://idp-software.com/vendors/kira-systems/
- **What it is:** Contract-intelligence platform. Hybrid AI: proprietary models
  grounded in verified extraction, with GenAI on top (to reduce hallucination);
  Grid Chat answers grounded in extraction data; 1,400+ smart fields across
  40+ legal areas; Concept Search by legal concept, not keyword; a grid-based
  workflow giving a tabular overview of risks and trends across all documents;
  a project-level toggle to disable GenAI; customer data not used for training;
  Quick Study trains a custom field from a handful of examples.
- **What to take for MeraHaq:** **ground every AI answer in extracted data.**
  Ask answers should show the extracted clause or section they rest on, and a
  visible **"AI off / extract-only" toggle** on Verify would build trust the way
  Kira's GenAI toggle does. The **grid overview of risk across all documents**
  is the right shape for a Documents table with a risk column. **Concept search**
  ("find indemnity concepts") beats keyword search for the Library.

## 7. Perplexity — answer engine

- **URL:** https://interfacelineage.com/perplexity-answer-engine
- **What it is:** AI answer engine. Numbered inline citations `[1][2]` are the
  trust mechanism — the footnote as an interface element. A sources panel shows
  URL, snippet and publication; one click takes you from claim to source.
  Pages turns an answer into a titled report with sections and a contents rail.
- **What to take for MeraHaq:** **numbered inline citations are non-negotiable
  for Ask.** Every factual claim in an answer gets a `[n]` linked to a source
  card (Act name, section, link into the Library). Add a **"Turn this answer
  into a report"** action that renders the Ask answer as a structured document
  with a contents rail — the bridge between Ask and Generate.

## 8. Claude Artifacts — AI-made documents, decks, dashboards

- **URL:** https://claude.com/features/artifacts?sort_date=desc
- **What it is:** Claude's Artifacts: docs, decks, dashboards, spreadsheets and
  animations that open *beside* the conversation, editable on the canvas, saved
  in an Artifacts tab, shareable by link (private by default), exportable to
  PowerPoint / Google Slides / Excel / CSV / PDF / MP4 / HTML. Dashboards built
  from a spreadsheet or a live CRM connection show their sources.
- **What to take for MeraHaq:** **the answer and its artefact side by side.**
  When Ask produces something long, or Generate produces a document, show the
  conversation/prompt on the left and the editable document on the right —
  never a chat bubble that swallows the result. **Private by default, share by
  link, export to common formats** is the exact sharing model for generated
  documents. **"Dashboards that show their sources"** reinforces the citation
  rule from Perplexity.

## 9. DocuSign — document signing workflow

- **URL:** https://help.lanteria.com/v1/docs/manage-document-signing-in-docusign
- **What it is:** E-signature workflow. Home shows Action Required / Waiting for
  Others / Expiring Soon / Completed at a glance; Manage splits Inbox / Sent /
  Drafts / Deleted; Quick Views filter by urgency; audit trail and reminders;
  status is always visible without opening the envelope.
- **What to take for MeraHaq:** **status without opening.** The Documents list
  should answer, from the row alone: what needs *me*, what waits on *others*,
  what is *expiring soon*, what is *done* — four glanceable groups on the
  Dashboard, exactly like DocuSign's home. **Quick Views** (Expiring soon,
  Awaiting me, Failed delivery) are the saved filters Documents needs.
  Every document gets a visible **audit trail and reminder** affordance.

## 10. PandaDoc — document summary page

- **URL:** https://support.pandadoc.com/en/articles/14838327-document-summary-page
- **What it is:** The post-send summary page for a document: header with name +
  status, recipients with their status and sent date, a timestamped Latest
  Activity log including delivery failures, and Related Documents with an
  explicit empty state ("No related documents" + an Add related document button).
- **What to take for MeraHaq:** **every action ends on a summary page, not a
  toast.** After Generate / Verify / share, show one page: what it is, its
  status, who has it, what happened when (including failures), and related
  items. Copy the **explicit empty state with its own action** — "No related
  documents" plus a button to add one — for Saved, History and Notifications
  whenever a list is empty, instead of a blank page.

## 11. Google Drive — Shared Drives (team ownership)

- **URL:** https://www.googally.com/blog/google-workspace-shared-drives
- **What it is:** A guide to Google Workspace Shared Drives: files belong to the
  team, not the person who created them, so work survives someone leaving.
  Five roles (Viewer → Commenter → Contributor → Content manager → Manager);
  deleted files restorable for 30 days from trash; a Manager-only delete with
  confirmation; the "if this person quit tomorrow, would the business need this
  file?" test for what belongs in a shared drive.
- **What to take for MeraHaq:** **ownership must be visible.** Documents should
  show who owns a file and who can do what (a small role label per document and
  per shared item), because legal documents outlive their uploader. The
  **30-day trash / restore** model is the right shape for MeraHaq's delete
  flow: soft-delete first, restore available, permanent delete confirmed.
  The "who needs this if I leave?" test is a good prompt for the Save/share
  dialog copy.

## 12. Datadog — security investigation dashboards

- **URL:** https://datadoghq.com/dg/security/investigation-dashboards/
- **What it is:** Security investigation dashboards: drag-and-drop customisable
  dashboards, trends broken down by entity (IP / user), anomaly drill-down,
  auto-prioritisation to reduce alert fatigue, relationship graphs for blast
  radius, filtering by severity / MITRE ATT&CK technique / entity, and a
  Security Inbox as a triage queue.
- **What to take for MeraHaq:** the **Security page as a triage queue, not a
  log.** Inbox-style: unreviewed injections first, auto-prioritised, with a
  "mark reviewed" action per item. **Filter by severity and by attack
  technique** (prompt injection, jailbreak, data exfiltration) the way Datadog
  filters by MITRE technique. A small **relationship view** — which agent, which
  document, which prompt — shows blast radius when one injection is found.
  Auto-prioritisation is the antidote to alert fatigue on the Security page.

## 13. Wiz — cloud security, risk as toxic combinations

- **URL:** https://yespress.io/wiz
- **What it is:** Cloud security platform. Its Security Graph ranks risk by
  **toxic combination** (Exposure + workload flaw + access to sensitive data)
  instead of a flat severity list; findings are routed to the team that can fix
  them; one shared list serves security and developers alike (95% of BMW's Wiz
  users were outside the security team); "Zero Critical Club" gamifies clearing
  criticals. Caution: snapshot cadence means dashboard state is periodically
  refreshed, not live — freshness must be communicated.
- **What to take for MeraHaq:** **rank security findings by combination, not by
  single severity.** A prompt-injection attempt that also touches a real
  document outranks a lone suspicious prompt. Route each finding to the owner
  who can act (the agent, the document, the user). And **always label data
  freshness** on the Security and Agents pages ("last checked 2 min ago") —
  Wiz's snapshot caveat applies equally to MeraHaq's simulated agents.

## 14. Grafana — data-viz panels

- **URL:** https://wiki.ai-engineering.at/en/grundlagen/grafana-introduction/
- **What it is:** Observability dashboards built from panels. One panel = one
  question: Stat (a single "right now" value + sparkline), Gauge, Bar Gauge,
  Table (top-N), Heatmap, Pie. Thresholds colour panels green / yellow / red.
  Related panels are grouped; the time range sits at the top; "No data" has a
  troubleshooting path (check source, query, time range) as an error-state model.
- **What to take for MeraHaq:** **one panel = one question** for the Dashboard
  and Agents pages — a Stat panel for "documents verified this week", a Bar
  Gauge for agent confidence, a top-N table for most-cited Acts. **Threshold
  colouring** (green / amber / red) is already MeraHaq's language; apply it to
  panels, not just pills. Copy the **"No data" troubleshooting** pattern for
  empty charts: say *why* there is no data and what to check, instead of an
  empty box.

## 15. Tableau — dashboard design best practices

- **URL:** https://senturus.com/blog/tableau-dashboard-design-10-best-practices/
- **What it is:** Ten dashboard practices: design with a goal in mind; the
  five-second rule (a user should grasp the dashboard's purpose in 5 seconds);
  a "driver" worksheet at the top that filters the detail worksheets below;
  start with summaries and drill down; pick the chart type for the goal (bars
  to compare, lines for trends, scatter for outliers, maps for geography);
  consistent colour per category; minimise objects (one worksheet with colour /
  size / shape instead of three charts); select / hover / menu navigation;
  don't distort with truncated axes; colour to emphasise, not overwhelm
  (Tufte's data-ink ratio, spotlighting only values over a threshold).
- **What to take for MeraHaq:** the **five-second rule** as the Dashboard's
  acceptance test, and the **driver + detail** layout: a summary strip at the
  top of the Dashboard that filters the lists below it when clicked. **Start
  with summaries, drill down** — the Library list should be a summary first,
  full Act text one click away. **Spotlighting** (highlight only values over a
  threshold) is the right way to show risk on the Agents page without painting
  everything amber.

## 16. Amplitude — product analytics, curated starting views

- **URL:** https://amplitude.com/docs/analytics/product-analytics
- **What it is:** Product analytics with four prebuilt views sharing the same
  filters and segmentation — Product Overview, Onboarding, Feature Engagement,
  Retention — so teams start from a curated dashboard, not a blank canvas.
  An onboarding funnel of up to 5 events; an engagement matrix plotting
  adoption vs frequency; retention in three tabs; teams fork their own views.
- **What to take for MeraHaq:** **never land a user on a blank canvas.**
  Dashboard, History and Agents should open on a curated default view with
  real content (or realistic sample content clearly labelled), and users fork
  their own views from it. The **onboarding funnel of up to 5 events** is a
  model for a first-run checklist (Ask a question → Verify a document →
  Generate a draft → Save → Share). The **adoption-vs-frequency matrix** could
  map Library Acts by "cited often / rarely" to surface neglected law.

## 17. Asana — five-zone app shell

- **URL:** https://help.asana.com/s/article/navigating-asana
- **What it is:** Work-management app with a five-zone shell: sidebar / header /
  top bar / main pane / task details pane. Home is a personal dashboard (due
  soon, recent projects); My Tasks auto-sorts into Recently Assigned / Today /
  Upcoming; Inbox is the notification centre; the same tasks switch between
  List / Board / Calendar / Timeline; favourites can be starred.
- **What to take for MeraHaq:** MeraHaq already has a left-sidebar shell; Asana
  validates it and adds two things: a **Home that is personal, not global**
  ("due soon" = expiring documents, "recent" = last-opened Acts), and
  **auto-sorted task groups** (Recently assigned / Today / Upcoming) for the
  Dashboard's next-actions list. The **same records in List / Board / Calendar /
  Timeline** maps onto Documents (list / kanban lifecycle / calendar of
  deadlines). **Starring** is a cheap, useful addition for Saved items.

## 18. Airtable — one table, many views

- **URL:** https://zapier.com/blog/airtable-views/
- **What it is:** A database where one underlying table is shown as Grid /
  Calendar / Kanban / Gallery / List / Form / Timeline / Gantt. Edit in one view
  and all views update. Hide or reorder fields ("hide all, then pick the few
  that matter"); filter with condition groups; favourite views; "Customize
  cards" limited to 4–5 fields per card.
- **What to take for MeraHaq:** **one record, many views** is the organising
  idea for Documents and Library: the same documents as a table, a kanban
  lifecycle, and a deadline calendar, always in sync. **Hide all, then pick the
  few fields that matter** is the rule for table columns on small screens —
  on mobile, a document row shows 4–5 fields max. **Favourite views** let a
  user pin "Expiring this month" and return to it in one tap.

## 19. HubSpot — deals pipeline

- **URL:** https://www.onthefuze.com/hubspot-insights-blog/hubspot-deals-pipeline
- **What it is:** CRM pipeline. Board columns carry column totals and a weighted
  amount (amount × stage probability); stages are named after what the buyer
  confirmed, not rep activity; time-in-stage is tracked; saved cleanup views
  (Past close date / No next step / Stuck in stage / Missing amount or owner);
  dead deals are closed as Closed Lost — not deleted, keeping the reason;
  bulk edit; a table view allows inline cell edits.
- **What to take for MeraHaq:** **name stages after what is confirmed, not what
  was done** — a document stage should read "Verified against playbook", not
  "Reviewed". **Time-in-stage** ("waiting 6 days") belongs on every stalled
  document and agent task. The **cleanup views** translate directly: "No next
  step", "Stuck in verification", "Missing owner". And **never delete a dead
  item — close it with a reason** (applies to dismissed security findings and
  abandoned drafts alike).

## 20. TurboTax — guided interview, not a form

- **URL:** https://www.getasearch.com/tax-software/turbotax/
- **What it is:** Guided tax filing. A plain-language interview fills the forms
  behind the answers — the user never sees a raw form unless they want to.
  Progress tracker; W-2 / 1099 auto-import by photo; real-time validation and a
  CompleteCheck review before filing; explainer videos for complex topics; an
  accuracy guarantee; Save & Sign Out, then "Pick up where I left off".
- **What to take for MeraHaq:** **Generate should be an interview, not a form.**
  Ask plain-language questions ("What kind of agreement is this? Who are the
  parties?") and fill the document behind the answers, with a progress tracker
  and a **review-before-finalise** step (MeraHaq's CompleteCheck). **Save &
  resume** ("Pick up where I left off") is essential for long legal drafts.
  Short explainers for complex legal concepts belong inline at the point of
  confusion, not in a help centre.

## 21. Typeform — conversational forms

- **URL:** https://www.Typeform.com/blog/mobile-form-design-best-practices
- **What it is:** Conversational-form guidance: one question at a time; group
  similar questions; Logic routes only relevant questions; progress bar + time
  estimate on the welcome screen; forms with more than 6 questions fall below
  50% completion; tap-friendly large controls, single-column options, limit
  open-ended questions (tap more, type less); a clear error prompt on required
  questions; preview in mobile view before publishing; high-contrast CTAs.
- **What to take for MeraHaq:** **one question at a time** for Generate and for
  the Ask follow-ups; **more than 6 questions kills completion** — keep the
  Generate interview to six or fewer, branching with Logic so irrelevant
  questions never appear. Show a **progress bar and a time estimate** ("about
  3 minutes") at the start of any multi-step flow. On mobile: large tap
  targets, single-column options, and a clear, specific error message on the
  exact field that needs fixing — never a generic "form invalid" banner.

## 22. LegalZoom — consumer legal documents

- **URL:** https://www.ncoa.org/product-resources/estate-planning/legalzoom-reviews/
- **What it is:** Consumer legal-document service. A questionnaire saves after
  each question, then moves to the next section; documents are tailored to
  jurisdiction / state rules as you answer; a will took ~40 minutes in testing;
  pricing shown upfront; free secure digital document storage; print / download /
  share at the end; optional attorney review; defined revision windows.
- **What to take for MeraHaq:** **save after every question** — the Generate
  interview must never lose work on a refresh (localStorage already persists
  state; make the save visible: "Saved just now"). **Tailor to jurisdiction as
  you answer** — if the user picks Punjab vs Sindh, the generated draft and the
  cited sections should change. **Show the cost/effort upfront** (time estimate,
  steps) and end every flow with **print / download / share** in one place,
  plus an explicit **"attorney review" / human-check step** for generated
  documents, even in a mock app.

## 23. SaaSFrame — SaaS onboarding UX (12 real examples)

- **URL:** https://www.saasframe.io/blog/saas-onboarding-ux-examples
- **What it is:** An analysis of 1,026 onboarding screens from 188 SaaS products.
  Findings: ask only questions that change the next screen; split setup into
  short named steps ("Step 2 of 5"); offer a template instead of a blank canvas;
  let AI fill the setup form from a URL; show a real, personal result before
  onboarding ends; use sample content so users can try before connecting
  anything; make technical steps verifiable ("Waiting for events", counter
  starting at 0); teach one rule with a worked example, not a tooltip tour;
  checklists work when each item is a real task with its own action button and
  at least one item is already done; end with a finish line that hands over the
  next step (e.g. the API key + the exact instruction to use it).
- **What to take for MeraHaq:** the **first-run checklist** for MeraHaq should
  follow this article literally: named steps with a counter, one item already
  checked (e.g. "Browse the Library" done by visiting), each row with its own
  button, a time estimate ("will not exceed 5 minutes"), and a finish screen
  that hands over the next action ("Ask your first question" with a sample
  question ready to tap). **Sample content first:** let a new user try Ask
  with a pre-loaded sample question about a real Act before they upload
  anything. **Only ask questions that change the next screen** — applies to
  Settings and to Generate alike.

## 24. Mobbin — real-product UI library (pattern overview)

- **URL:** https://stack.liuhuo.org/en/discover/mobbin
- **What it is:** A library of shipped-product UI: as of 2026-09-08, 1,428 apps,
  621,500+ screens, 323,900 flows. Search by screen pattern, UI element, and
  text inside screenshots; multi-step flows with screen recordings and an
  Interactive Mode (walk through via hotspots); version history per app — all
  from shipped products, not concept work.
- **What to take for MeraHaq:** **study flows, not screens.** When redesigning
  any MeraHaq flow (onboarding, Verify, Generate), benchmark the equivalent
  flow in 3–5 shipped products first and copy the *sequence*, not the look.
  **Search by UI element and by text inside screenshots** is a research method
  worth copying into the Library: search Acts by the text inside them, not
  just titles. **Version history** is a reminder to keep MeraHaq's own design
  decisions versioned — this file is one such record.

## 25. Page Flows — recorded user flows

- **URL:** https://pageflows.com/faq/
- **What it is:** A curated library of recorded user flows from 300+ real
  products (Spotify, Airbnb, Slack, Notion): full screen recordings with
  step-by-step annotations explaining *why* each design decision was made —
  onboarding, sign-up, checkout, upgrade, cancellation, permission prompts,
  settings. Searchable by app, flow type, industry, and even text inside
  screenshots. 4,000+ recordings as of 2026-09-21.
- **What to take for MeraHaq:** **annotations that explain why, not just what.**
  MeraHaq's empty states, error messages and confirmations should carry a
  one-line reason ("We ask this because the draft changes with jurisdiction"),
  the way Page Flows annotates each step. Its **pattern index** (onboarding
  checklists, empty states, permission prompts, cancellation flows) is a
  checklist for MeraHaq's own audit: every one of those patterns exists in
  this app and each deserves a deliberate design. Study **cancellation flows**
  before designing "delete account / clear all data" in Settings — the best
  products make leaving graceful and reversible.

## 26. Dribbble — Sendwave SaaS Analytics Dashboard (Wavespace)

- **URL:** https://dribbble.com/wavespaceagency/tags/ui-design?page=12
- **What it is:** A Dribbble shot list from the Wavespace agency, including the
  "Sendwave — SaaS Analytics Dashboard" shot and an "Email Campaign Builder
  Dashboard & Form" shot. (Different from the KAYAN shot in the original
  research.) The analytics shot shows a dense SaaS dashboard; the campaign
  builder pairs a dashboard with a form in the same view.
- **What to take for MeraHaq:** **dashboard + form in one view.** The Generate
  page should pair the form and a live preview the way the campaign-builder
  shot does, rather than hiding the result behind a submit button. The
  analytics shot is a caution as much as a model: dense dashboards need a
  clear visual hierarchy — one hero number, then supporting charts — or they
  read as noise. Treat Dribbble as composition reference only, never as a
  source of working patterns.

## 27. Behance — Pacta, Contract & Legal Management Dashboard UI Kit

- **URL:** https://www.behance.net/asset/837551/Pacta---Contract-Legal-Management-Dashboard-UI-Kit
- **What it is:** A contract and legal management dashboard UI kit covering the
  whole contract lifecycle — drafting, approval, signature, compliance, risk
  monitoring, renewal tracking — in one cohesive dashboard experience, built
  for legal teams and compliance platforms.
- **What to take for MeraHaq:** **the whole lifecycle in one view.** MeraHaq's
  Dashboard should show a document's lifecycle position (draft → approval →
  signature → compliance → renewal) as a single horizontal journey, not as
  disconnected pages. **Renewal tracking** deserves its own Dashboard module —
  it is the one lifecycle stage MeraHaq currently under-serves. Again, a UI
  kit is composition reference, not a working pattern.

## 28. Awwwards — Hear.ai (Écrin Digital, Honorable Mention, March 2026)

- **URL:** https://www.ecrin.digital/works/hear-ai
- **What it is:** The Awwwards Honorable Mention (March 2026) case study for
  Hear.ai, an AI conversation-intelligence site: a scroll-driven narrative where
  the product's logic — listen, understand, act — becomes the way you move
  through the page. One rule governed all motion: "if a motion did not explain
  something, it did not ship." An orbit stepper snaps scroll progress into
  three eased steps, one sentence + one visual each; the hero's field lines
  react to scroll; the closing CTA is a door that turns into a wormhole.
- **What to take for MeraHaq:** **"if a motion did not explain something, it did
  not ship."** Adopt this as MeraHaq's motion rule — the app currently has no
  motion system, and this is the test any animation must pass. The **three-step
  orbit stepper** (one sentence + one visual per step) is the right shape for
  explaining how MeraHaq works on first run: Ask → Verify → Generate, three
  states, no long feature list. **Scroll-driven storytelling** applies to the
  Library's Act pages: reveal a long Act in sections, one idea at a time.

## 29. Godly — finance dashboards that meet the visual bar (via Saasfactor)

- **URL:** https://www.saasfactor.co/blogs/godly-website-finance-dashboard-examples
- **What it is:** 25 real finance dashboards meeting the Godly visual bar.
  Patterns observed: Mercury puts the calm balance first in the largest text,
  charts after the number; Ramp is task-first (approvals, receipts, due bills
  before historical charts); Wise shows fees and delivery time *before*
  confirmation, with a step tracker after; Brex shows budgets as "used vs
  remaining" with a progress bar; tabular numerals, right-aligned amounts, a
  minus sign as well as colour for negatives; colour only for state; test vs
  live data clearly separated; one total plus a breakdown underneath.
- **What to take for MeraHaq:** **the number first, the chart after.** The
  Dashboard's hero stat should be a single calm number (e.g. "3 documents need
  you"), with charts underneath. **Task-first, not history-first:** approvals
  and expiring items before historical charts — the same lesson as Ramp.
  **Show the consequence before confirmation** (Wise): before a user shares or
  publishes a document, show exactly who will see it and what they can do.
  **Tabular numerals, right-aligned amounts, minus sign + colour for
  negatives** — apply to any numbers in Documents and Agents. And **label
  mock data as mock** the way these dashboards label test vs live data.

## 30. Refero — folk CRM style record

- **URL:** https://refero.design/styles/d3d61521-eae9-4423-b064-e292ed130e38
- **What it is:** A measured style record for folk.app (a CRM): airy light style,
  near-black grotesk headlines, a dusty pastel stage per task, fine rules and
  square frames, catalogue feel; full measured palette, type scale, and Do /
  Don't guidelines. One rule stands out: highlight only a short phrase inline,
  never a whole card background.
- **What to take for MeraHaq:** **highlight a phrase, never a whole card.**
  In Ask answers and Verify findings, emphasise the key clause inline — do not
  wash the whole card amber. The **measured style record** itself is a model:
  MeraHaq's design tokens (palette, type scale, spacing, Do / Don't) should be
  written down in one place so future changes stay consistent. The **dusty
  pastel stage per task** suggests giving each agent in the Agents page a
  distinct, muted stage colour — used sparingly, for identity, not decoration.

## 31. Land-book — curated website gallery

- **URL:** https://land-book.com/?view=mobile&color=222260&colorSensitiveness=4.5
- **What it is:** A daily curated website gallery, filterable by page type
  (Landing, Pricing, Sign Up, Case Study), colour, style, industry and
  typography — plus a separate Sections collection (Hero, Pricing, Testimonial,
  Footer) for studying one part of a page, and Mobile / Motion / OG Images /
  Headlines collections. Save to boards.
- **What to take for MeraHaq:** **study one section at a time.** When improving
  MeraHaq, benchmark one section (e.g. the Dashboard hero, the Settings form,
  the empty state) against the best examples of that section, rather than
  redesigning whole pages. The **filter-by-colour** idea is useful for the
  Library: filter Acts by area of law the way Land-book filters by colour.
  The **mobile view** filter is a standing reminder: every new MeraHaq screen
  gets reviewed at 390px first, not last.

## 32. Lapa Ninja — landing-page archive since 2015

- **URL:** https://stack.liuhuo.org/en/discover/lapa-ninja
- **What it is:** An archive of 7,300+ real landing pages as full-page
  screenshots plus scroll-through videos and font / colour metadata; searchable
  by colour or typeface; historical versions of the same page; boards for
  saving by project or mood.
- **What to take for MeraHaq:** **historical versions are the lesson.** Seeing
  how a good page evolved teaches more than a single screenshot — keep
  MeraHaq's own past versions (this research file, the original RESEARCH.md)
  as the record of why decisions changed. **Search by typeface** reinforces the
  Fraunces + Inter pairing: the display serif is doing real work (authority,
  tradition) and should be used for Act titles and verdicts, not body copy.
  Full-page screenshots are a reminder to review MeraHaq pages as a whole
  scroll, not just above the fold — especially the long Library Act pages.

---

## Synthesis — 8 patterns to apply to MeraHaq

1. **Answer first, evidence one click away.** (Perplexity, Kira, Claude Artifacts)
   Every AI answer — Ask, Verify, Generate — leads with the conclusion, then
   numbered citations to the exact Act section or extracted clause. No claim
   without a source; no source more than one click away. Add an extract-only /
   AI-off toggle on Verify.
2. **Next-action-first dashboards.** (DocuSign, Ironclad, HubSpot, Godly/Ramp,
   Wiz) The Dashboard opens with what needs *you*, who is waiting, and what
   expires soon — one calm hero number, then tasks, then history. Stages are
   named after what is confirmed; time-in-stage is shown; stale items get
   cleanup views ("No next step", "Stuck in verification"). Risk is ranked by
   toxic combination, not flat severity.
3. **Traffic-light verdicts, spotlighted not washed.** (Luminance, Grafana,
   Tableau, Refero) Red / amber / green against a playbook, with a numeric
   risk score where it helps comparison. Colour emphasises a threshold or a
   short phrase inline — never a whole card. One panel answers one question;
   the five-second rule is the Dashboard's acceptance test.
4. **Guided interviews, not forms.** (TurboTax, Typeform, LegalZoom, SaaSFrame)
   Generate becomes a plain-language interview of six questions or fewer,
   branching so irrelevant questions never appear, with a progress bar, a time
   estimate, save-after-every-question ("Saved just now"), a review step before
   finalising, and a finish screen that hands over the next action. Only ask
   questions that change the next screen.
5. **One record, many views — and a summary after every action.** (Airtable,
   Asana, Juro, PandaDoc, DocuSign) The same documents appear as table, kanban
   lifecycle and deadline calendar, always in sync; saved views per job. Every
   action ends on a summary page (what, status, who has it, timestamped
   activity including failures, related items) — and every empty list gets an
   explicit empty state with its own action button.
6. **Triage queues for security, with freshness labelled.** (Datadog, Wiz,
   Grafana) The Security page is an inbox: auto-prioritised, filterable by
   severity and attack technique, each finding routed to its owner, closed with
   a reason rather than deleted. Every simulated or refreshed value carries a
   "last checked" timestamp; mock data is labelled as mock.
7. **Motion must explain something; sections are studied one at a time.**
   (Hear.ai, Land-book, Lapa Ninja, Mobbin, Page Flows) Adopt Hear.ai's rule —
   no animation ships unless it explains something. Explain MeraHaq in three
   steps (Ask → Verify → Generate), one sentence + one visual each. Benchmark
   one section at a time against shipped products, and annotate design decisions
   with their reason, the way Page Flows annotates flows.
8. **Meet the user inside the document; show consequences before confirmation.**
   (Spellbook, Robin AI, Google Drive, Wise via Godly) Analysis sits beside
   the document text; each suggested change is an individual approve / edit /
   reject. Ownership and roles are visible on every shared document;
   soft-delete with 30-day restore. Before any share or publish, show exactly
   who will see the document and what they can do.

---

*Researched 2026-12-08. All 32 resources were opened and read the same day.
No app code was changed. Inspiration only — no layouts, branding, copy or
assets were copied from any resource listed above.*

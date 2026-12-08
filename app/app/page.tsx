"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card, CardHeader, Badge, Stat, EmptyState } from "@/components/ui/primitives";
import { MessageSquareText, FileSearch, ShieldCheck, PenLine, ArrowRight, Clock, Bookmark, AlertTriangle, FileText, BadgeCheck, ListChecks, BookOpen } from "lucide-react";
import { MOCK_ANSWERS, SAMPLE_DOCS, SEED_ACTIVITY, DASHBOARD_WEEK, DASHBOARD_WEEK_RANGE, DASHBOARD_PREV_WEEK, DASHBOARD_TIMELINE } from "@/lib/data";
import { load, KEYS } from "@/lib/store";
import type { Conversation, SecurityEvent } from "@/lib/types";
import { SEED_SECURITY_EVENTS } from "@/lib/mock";
import { Area, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useLanguage } from "@/lib/i18n";

const RED = "#B42318";
const GREEN = "#0E7C6B";
const AMBER = "#B54708";
const SLATE = "#94A3B8";

function pctChange(current: number, previous: number): string {
  const p = Math.round(((current - previous) / previous) * 100);
  return p >= 0 ? `+${p}` : `${p}`;
}

interface TimelineRow { kind: "question" | "document" | "security"; title: string; detail: string; time: string; href: string; }

export default function Dashboard() {
  const { t } = useLanguage();
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [savedCount, setSavedCount] = useState(0);
  const [hasConversations, setHasConversations] = useState(false);
  const [securityHistory, setSecurityHistory] = useState<SecurityEvent[]>(SEED_SECURITY_EVENTS);
  useEffect(() => {
    setUser(load(KEYS.user, null));
    setSavedCount(load<string[]>(KEYS.savedAnswers, []).length + load<string[]>(KEYS.bookmarks, []).length);
    setHasConversations(load<Conversation[]>(KEYS.conversations, []).length > 0);
    setSecurityHistory(load<SecurityEvent[]>(KEYS.securityHistory, SEED_SECURITY_EVENTS));
  }, []);
  const firstName = (user?.name || t("dashboard.guestName")).split(" ")[0];

  // ---- One reconciled dataset: every figure below comes from DASHBOARD_WEEK.
  const weekData = DASHBOARD_WEEK.map((d) => ({ day: t(`dashboard.week${d.dayKey}`), queries: d.queries, blocked: d.blocked, flagged: d.flagged }));
  const totalQueries = DASHBOARD_WEEK.reduce((s, d) => s + d.queries, 0); // 143
  const totalBlocked = DASHBOARD_WEEK.reduce((s, d) => s + d.blocked, 0); // 22
  const totalFlagged = DASHBOARD_WEEK.reduce((s, d) => s + d.flagged, 0); // 7
  const totalScreened = totalQueries + totalBlocked + totalFlagged; // 172
  const blockedPct = ((totalBlocked / totalScreened) * 100).toFixed(1); // 12.8%
  const flaggedPct = ((totalFlagged / totalScreened) * 100).toFixed(1); // 4.1%

  const docsAnalysed = SAMPLE_DOCS.filter((d) => d.status === "Analysed").length; // 3 of 5
  const docsReady = SAMPLE_DOCS.length - docsAnalysed; // 2

  // Usage by functionality, counted from the seeded activity kinds.
  const kindCount = (kind: string) => SEED_ACTIVITY.filter((a) => a.kind === kind).length;
  const usageData = [
    { name: t("dashboard.usageAsk"), value: kindCount("Question") },
    { name: t("dashboard.usageDocuments"), value: kindCount("Document") },
    { name: t("dashboard.usageGenerate"), value: kindCount("Draft") },
    { name: t("dashboard.usageVerify"), value: kindCount("Verification") },
    { name: t("dashboard.usageSecurity"), value: kindCount("Security") },
  ];
  const docsData = [
    { name: t("dashboard.docsAnalysed"), value: docsAnalysed, fill: GREEN },
    { name: t("dashboard.docsReady"), value: docsReady, fill: SLATE },
  ];

  // Security overview, derived from the stored security history (seeded events
  // plus any tests the user has run) — never hardcoded.
  const threatEvents = securityHistory.filter((e) => e.verdict !== "allowed");
  const topThreat = (() => {
    const counts = new Map<string, number>();
    for (const e of threatEvents) counts.set(e.category, (counts.get(e.category) ?? 0) + 1);
    let top: string | null = null;
    for (const [cat, n] of counts) if (!top || n > (counts.get(top) ?? 0)) top = cat;
    return top;
  })();
  const latestEvent = securityHistory[0] ?? null;
  const hasRunSecurityTest = securityHistory.some((e) => !SEED_SECURITY_EVENTS.some((s) => s.id === e.id));

  // One merged timeline from the three real sources — no repeated lists.
  const timeline: TimelineRow[] = DASHBOARD_TIMELINE.flatMap((entry): TimelineRow[] => {
    if (entry.kind === "question") {
      const a = MOCK_ANSWERS.find((x) => x.id === entry.refId);
      if (!a) return [];
      return [{ kind: entry.kind, title: a.question, detail: `${a.provisions[0].act} · ${a.provisions[0].section} · ${t("dashboard.sourcesCount", { count: a.sources.length })}`, time: entry.time, href: `/app/ask?q=${encodeURIComponent(a.question)}` }];
    }
    if (entry.kind === "document") {
      const d = SAMPLE_DOCS.find((x) => x.id === entry.refId);
      if (!d) return [];
      return [{ kind: entry.kind, title: d.name, detail: `${d.type} · ${d.date}`, time: entry.time, href: "/app/documents" }];
    }
    const e = securityHistory.find((x) => x.id === entry.refId) ?? SEED_SECURITY_EVENTS.find((x) => x.id === entry.refId);
    if (!e) return [];
    return [{ kind: entry.kind, title: e.category, detail: e.explanation, time: entry.time, href: "/app/security" }];
  });

  const QUICK = [
    { href: "/app/ask", icon: MessageSquareText, t: t("dashboard.quickAskTitle"), b: t("dashboard.quickAskBody") },
    { href: "/app/documents", icon: FileSearch, t: t("dashboard.quickAnalyseTitle"), b: t("dashboard.quickAnalyseBody") },
    { href: "/app/generate", icon: PenLine, t: t("dashboard.quickDraftTitle"), b: t("dashboard.quickDraftBody") },
    { href: "/app/verify", icon: BadgeCheck, t: t("dashboard.quickVerifyTitle"), b: t("dashboard.quickVerifyBody") },
  ];

  // Recommended next actions, from real state (at most 3).
  const nextActions: { icon: typeof MessageSquareText; title: string; body: string; href: string; cta: string }[] = [];
  if (!hasConversations) nextActions.push({ icon: MessageSquareText, title: t("dashboard.nextAskTitle"), body: t("dashboard.nextAskBody"), href: "/app/ask", cta: t("dashboard.nextAskCta") });
  if (savedCount === 0) nextActions.push({ icon: Bookmark, title: t("dashboard.nextSaveTitle"), body: t("dashboard.nextSaveBody"), href: "/app/ask", cta: t("dashboard.nextSaveCta") });
  if (!hasRunSecurityTest) nextActions.push({ icon: ShieldCheck, title: t("dashboard.nextSecurityTitle"), body: t("dashboard.nextSecurityBody"), href: "/app/security", cta: t("dashboard.nextSecurityCta") });
  if (nextActions.length === 0) nextActions.push({ icon: BookOpen, title: t("dashboard.nextLibraryTitle"), body: t("dashboard.nextLibraryBody"), href: "/app/library", cta: t("dashboard.nextLibraryCta") });

  const kindMeta = {
    question: { icon: MessageSquareText, tone: "blue" as const, label: t("dashboard.kindQuestion") },
    document: { icon: FileText, tone: "slate" as const, label: t("dashboard.kindDocument") },
    security: { icon: ShieldCheck, tone: "red" as const, label: t("dashboard.kindSecurity") },
  };

  return (
    <AppShell title={t("dashboard.welcome", { name: firstName })} subtitle={t("dashboard.subtitle")}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone="amber">{t("dashboard.demoBadge")}</Badge>
        <p className="text-xs text-slate-500">{t("dashboard.demoNote")}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label={t("dashboard.statQuestions")} value={String(totalQueries)} delta={t("dashboard.deltaVsPrev", { pct: pctChange(totalQueries, DASHBOARD_PREV_WEEK.queries), prev: DASHBOARD_PREV_WEEK.queries })} icon={<MessageSquareText className="h-5 w-5" />} />
        <Stat label={t("dashboard.statDocuments")} value={String(docsAnalysed)} delta={t("dashboard.deltaDocuments", { analysed: docsAnalysed, total: SAMPLE_DOCS.length })} icon={<FileSearch className="h-5 w-5" />} />
        <Stat label={t("dashboard.statThreats")} value={String(totalBlocked)} delta={t("dashboard.deltaVsPrev", { pct: pctChange(totalBlocked, DASHBOARD_PREV_WEEK.blocked), prev: DASHBOARD_PREV_WEEK.blocked })} icon={<ShieldCheck className="h-5 w-5" />} />
        <Stat label={t("dashboard.statScreened")} value={String(totalScreened)} delta={t("dashboard.deltaScreened", { questions: totalQueries, blocked: totalBlocked, flagged: totalFlagged })} icon={<ListChecks className="h-5 w-5" />} />
        <Stat label={t("dashboard.statSaved")} value={String(savedCount)} delta={t("dashboard.deltaSaved")} icon={<Bookmark className="h-5 w-5" />} />
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{t("dashboard.quickActions")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK.map((q) => (
            <Link key={q.href} href={q.href} className="group rounded-lg border border-line bg-white p-5 shadow-card transition-colors hover:border-brand">
              <q.icon className="h-6 w-6 text-brand" />
              <p className="mt-3 text-base font-semibold text-slate-900 group-hover:text-brand">{q.t}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">{q.b}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader title={t("dashboard.activityTitle")} sub={t("dashboard.activitySub", { range: DASHBOARD_WEEK_RANGE })} action={<Badge tone="green"><ShieldCheck className="h-3 w-3" /> {t("dashboard.allAgents")}</Badge>} />
          <div className="h-64 px-4 pb-4 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={weekData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} label={{ value: t("dashboard.chartQuestions"), angle: -90, position: "insideLeft", fontSize: 12, fill: GREEN }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} label={{ value: t("dashboard.chartBlocked"), angle: 90, position: "insideRight", fontSize: 12, fill: RED }} />
                <Tooltip formatter={(v: number, name: string) => [v, name === "queries" ? t("dashboard.chartQuestions") : t("dashboard.chartBlocked")]} />
                <Area yAxisId="left" type="monotone" dataKey="queries" stroke={GREEN} fill={GREEN} fillOpacity={0.15} strokeWidth={2} isAnimationActive={false} />
                <Line yAxisId="right" type="monotone" dataKey="blocked" stroke={RED} strokeWidth={2} dot={{ r: 3, fill: RED }} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-5 border-t border-line px-5 py-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: GREEN }} /> {t("dashboard.legendQuestions")}</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: RED }} /> {t("dashboard.legendBlocked")}</span>
          </div>
          <table className="sr-only">
            <caption>{t("dashboard.activityTitle")}</caption>
            <thead><tr><th>{t("dashboard.dayCol")}</th><th>{t("dashboard.chartQuestions")}</th><th>{t("dashboard.chartBlocked")}</th></tr></thead>
            <tbody>{weekData.map((d) => (<tr key={d.day}><td>{d.day}</td><td>{d.queries}</td><td>{d.blocked}</td></tr>))}</tbody>
          </table>
        </Card>

        <Card className="min-w-0">
          <CardHeader title={t("dashboard.usageTitle")} sub={t("dashboard.usageSub")} />
          <div className="h-64 px-4 pb-4 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usageData} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} label={{ value: t("dashboard.axisCount"), position: "insideBottom", offset: -4, fontSize: 12, fill: "#64748b" }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={110} />
                <Tooltip formatter={(v: number) => [v, t("dashboard.axisCount")]} />
                <Bar dataKey="value" fill={GREEN} radius={[0, 4, 4, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <table className="sr-only">
            <caption>{t("dashboard.usageTitle")}</caption>
            <thead><tr><th>{t("dashboard.functionCol")}</th><th>{t("dashboard.axisCount")}</th></tr></thead>
            <tbody>{usageData.map((d) => (<tr key={d.name}><td>{d.name}</td><td>{d.value}</td></tr>))}</tbody>
          </table>
        </Card>

        <Card className="min-w-0">
          <CardHeader title={t("dashboard.docsTitle")} sub={t("dashboard.docsSub")} />
          <div className="h-64 px-4 pb-4 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip formatter={(v: number, name: string) => [v, name]} />
                <Pie data={docsData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} isAnimationActive={false}>
                  {docsData.map((d) => (<Cell key={d.name} fill={d.fill} />))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-5 border-t border-line px-5 py-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: GREEN }} /> {t("dashboard.docsAnalysed")}: {docsAnalysed}</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: SLATE }} /> {t("dashboard.docsReady")}: {docsReady}</span>
          </div>
          <table className="sr-only">
            <caption>{t("dashboard.docsTitle")}</caption>
            <thead><tr><th>{t("dashboard.statusCol")}</th><th>{t("dashboard.axisCount")}</th></tr></thead>
            <tbody>{docsData.map((d) => (<tr key={d.name}><td>{d.name}</td><td>{d.value}</td></tr>))}</tbody>
          </table>
        </Card>

        <Card className="min-w-0">
          <CardHeader title={t("dashboard.secChartTitle")} sub={t("dashboard.secChartSub")} />
          <div className="h-64 px-4 pb-4 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} label={{ value: t("dashboard.axisCount"), angle: -90, position: "insideLeft", fontSize: 12, fill: "#64748b" }} />
                <Tooltip formatter={(v: number, name: string) => [v, name === "blocked" ? t("dashboard.secBlocked") : t("dashboard.secFlagged")]} />
                <Bar dataKey="blocked" stackId="threats" fill={RED} isAnimationActive={false} />
                <Bar dataKey="flagged" stackId="threats" fill={AMBER} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-5 border-t border-line px-5 py-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: RED }} /> {t("dashboard.secBlocked")}</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: AMBER }} /> {t("dashboard.secFlagged")}</span>
          </div>
          <table className="sr-only">
            <caption>{t("dashboard.secChartTitle")}</caption>
            <thead><tr><th>{t("dashboard.dayCol")}</th><th>{t("dashboard.secBlocked")}</th><th>{t("dashboard.secFlagged")}</th></tr></thead>
            <tbody>{weekData.map((d) => (<tr key={d.day}><td>{d.day}</td><td>{d.blocked}</td><td>{d.flagged}</td></tr>))}</tbody>
          </table>
        </Card>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader title={t("dashboard.securityTitle")} sub={t("dashboard.securitySub")} />
          <div className="space-y-4 px-5 py-4">
            <div className="flex items-center justify-between"><span className="text-sm text-slate-600">{t("dashboard.inputsScreened")}</span><span className="text-sm font-semibold text-slate-900">{totalScreened}</span></div>
            <div className="flex items-center justify-between"><span className="text-sm text-slate-600">{t("dashboard.blocked")}</span><span className="text-sm font-semibold text-red-700">{totalBlocked} ({blockedPct}%)</span></div>
            <div className="flex items-center justify-between"><span className="text-sm text-slate-600">{t("dashboard.flagged")}</span><span className="text-sm font-semibold text-amber-700">{totalFlagged} ({flaggedPct}%)</span></div>
            <div className="flex items-center justify-between"><span className="text-sm text-slate-600">{t("dashboard.topThreat")}</span>{topThreat ? <Badge tone="red">{topThreat}</Badge> : <span className="text-sm text-slate-500">—</span>}</div>
            {latestEvent && (
              <div className="rounded-md bg-red-50 p-3 text-xs leading-relaxed text-red-800">
                <span className="flex items-center gap-1.5 font-semibold"><AlertTriangle className="h-3.5 w-3.5" /> {t("dashboard.latestEvent")}</span>
                <span className="mt-1 block">{t("dashboard.latestEventBody", { category: latestEvent.category, time: latestEvent.time, score: latestEvent.score })}</span>
              </div>
            )}
            <p className="text-xs leading-relaxed text-slate-500">{t("dashboard.securityDemoNote")}</p>
            <Link href="/app/security" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark">{t("dashboard.openSecurity")} <ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
          </div>
        </Card>

        <Card className="min-w-0">
          <CardHeader title={t("dashboard.nextTitle")} sub={t("dashboard.nextSub")} />
          <div className="divide-y divide-slate-100">
            {nextActions.slice(0, 3).map((a) => (
              <div key={a.title} className="flex items-start gap-3 px-5 py-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-light text-brand"><a.icon className="h-5 w-5" /></div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{a.body}</p>
                  <Link href={a.href} className="mt-1.5 inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-brand hover:text-brand-dark">{a.cta} <ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Card className="min-w-0">
          <CardHeader title={t("dashboard.timelineTitle")} sub={t("dashboard.timelineSub")} />
          {timeline.length === 0 ? (
            <EmptyState icon={<MessageSquareText className="h-6 w-6" />} title={t("dashboard.timelineEmptyTitle")} body={t("dashboard.timelineEmptyBody")} action={<Link href="/app/ask" className="inline-flex min-h-[44px] items-center rounded-md bg-brand px-4 text-sm font-medium text-white hover:bg-brand-dark">{t("dashboard.timelineEmptyCta")}</Link>} />
          ) : (
            <div className="divide-y divide-slate-100">
              {timeline.map((row) => {
                const meta = kindMeta[row.kind];
                const Icon = meta.icon;
                return (
                  <Link key={`${row.kind}-${row.title}`} href={row.href} className="flex items-start gap-3 px-5 py-3.5 hover:bg-slate-50">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><Icon className="h-4 w-4" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900">{row.title}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">{row.detail}</p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400"><Clock className="h-3 w-3" />{row.time}</p>
                    </div>
                    <Badge tone={meta.tone} className="ms-auto shrink-0">{meta.label}</Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}

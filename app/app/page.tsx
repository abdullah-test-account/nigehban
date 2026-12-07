"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card, CardHeader, Badge, Stat } from "@/components/ui/primitives";
import { MessageSquareText, FileSearch, ShieldCheck, PenLine, ArrowRight, Clock, Bookmark, AlertTriangle, CheckCircle2, FileText, BadgeCheck } from "lucide-react";
import { MOCK_ANSWERS, SAMPLE_DOCS, SEED_ACTIVITY } from "@/lib/data";
import { load, KEYS } from "@/lib/store";
import type { NotificationItem } from "@/lib/types";
import { SEED_NOTIFICATIONS } from "@/lib/data";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useLanguage } from "@/lib/i18n";

export default function Dashboard() {
  const { t } = useLanguage();
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [savedCount, setSavedCount] = useState(0);
  useEffect(() => {
    setUser(load(KEYS.user, null));
    setNotifications(load(KEYS.notifications, SEED_NOTIFICATIONS));
    setSavedCount(load<string[]>(KEYS.savedAnswers, []).length + load<string[]>(KEYS.bookmarks, []).length);
  }, []);
  const firstName = (user?.name || t("dashboard.guestName")).split(" ")[0];

  const WEEK = [
    { day: t("dashboard.weekMon"), queries: 18, blocked: 3 }, { day: t("dashboard.weekTue"), queries: 24, blocked: 5 }, { day: t("dashboard.weekWed"), queries: 21, blocked: 2 },
    { day: t("dashboard.weekThu"), queries: 29, blocked: 7 }, { day: t("dashboard.weekFri"), queries: 26, blocked: 4 }, { day: t("dashboard.weekSat"), queries: 14, blocked: 1 }, { day: t("dashboard.weekSun"), queries: 11, blocked: 0 },
  ];

  const QUICK = [
    { href: "/app/ask", icon: MessageSquareText, t: t("dashboard.quickAskTitle"), b: t("dashboard.quickAskBody") },
    { href: "/app/documents", icon: FileSearch, t: t("dashboard.quickAnalyseTitle"), b: t("dashboard.quickAnalyseBody") },
    { href: "/app/generate", icon: PenLine, t: t("dashboard.quickDraftTitle"), b: t("dashboard.quickDraftBody") },
    { href: "/app/verify", icon: BadgeCheck, t: t("dashboard.quickVerifyTitle"), b: t("dashboard.quickVerifyBody") },
    { href: "/app/security", icon: ShieldCheck, t: t("dashboard.quickSecurityTitle"), b: t("dashboard.quickSecurityBody") },
    { href: "/app/library", icon: FileText, t: t("dashboard.quickLibraryTitle"), b: t("dashboard.quickLibraryBody") },
  ];

  return (
    <AppShell title={t("dashboard.welcome", { name: firstName })} subtitle={t("dashboard.subtitle")}>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={t("dashboard.statQuestions")} value="143" delta={t("dashboard.deltaQuestions")} icon={<MessageSquareText className="h-5 w-5" />} />
        <Stat label={t("dashboard.statDocuments")} value="27" delta={t("dashboard.deltaDocuments")} icon={<FileSearch className="h-5 w-5" />} />
        <Stat label={t("dashboard.statThreats")} value="47" delta={t("dashboard.deltaThreats")} icon={<ShieldCheck className="h-5 w-5" />} />
        <Stat label={t("dashboard.statSaved")} value={String(savedCount)} delta={t("dashboard.deltaSaved")} icon={<Bookmark className="h-5 w-5" />} />
      </div>

      <div className="mt-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{t("dashboard.quickActions")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {QUICK.map((q) => (
            <Link key={q.href} href={q.href} className="group rounded-lg border border-line bg-white p-4 shadow-card transition-colors hover:border-brand">
              <q.icon className="h-5 w-5 text-brand" />
              <p className="mt-3 text-sm font-semibold text-slate-900 group-hover:text-brand">{q.t}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{q.b}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader title={t("dashboard.activityTitle")} sub={t("dashboard.activitySub")} action={<Badge tone="green"><CheckCircle2 className="h-3 w-3" /> {t("dashboard.allAgents")}</Badge>} />
          <div className="h-64 min-w-0 overflow-x-auto px-4 pb-4 pt-4">
            <div className="h-full min-w-[420px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEK} margin={{ top: 0, right: 8, left: -18, bottom: 0 }}>
                <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: number, name: string) => [v, name === "queries" ? t("dashboard.chartQuestions") : t("dashboard.chartBlocked")]} />
                <Bar dataKey="queries" fill="#0E7C6B" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                <Bar dataKey="blocked" fill="#B42318" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
            </div>
          </div>
          <div className="flex gap-5 border-t border-line px-5 py-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand" /> {t("dashboard.legendQuestions")}</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-red-600" /> {t("dashboard.legendBlocked")}</span>
          </div>
        </Card>

        <Card className="min-w-0">
          <CardHeader title={t("dashboard.securityTitle")} sub={t("dashboard.securitySub")} />
          <div className="space-y-4 px-5 py-4">
            <div className="flex items-center justify-between"><span className="text-sm text-slate-600">{t("dashboard.inputsScreened")}</span><span className="text-sm font-semibold text-slate-900">1,284</span></div>
            <div className="flex items-center justify-between"><span className="text-sm text-slate-600">{t("dashboard.blocked")}</span><span className="text-sm font-semibold text-red-700">47 (3.7%)</span></div>
            <div className="flex items-center justify-between"><span className="text-sm text-slate-600">{t("dashboard.flagged")}</span><span className="text-sm font-semibold text-amber-700">19 (1.5%)</span></div>
            <div className="flex items-center justify-between"><span className="text-sm text-slate-600">{t("dashboard.topThreat")}</span><Badge tone="red">Instruction override</Badge></div>
            <div className="rounded-md bg-red-50 p-3 text-xs leading-relaxed text-red-800">
              <span className="flex items-center gap-1.5 font-semibold"><AlertTriangle className="h-3.5 w-3.5" /> {t("dashboard.latestEvent")}</span>
              <span className="mt-1 block">{t("dashboard.latestEventBody")}</span>
            </div>
            <Link href="/app/security" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark">{t("dashboard.openSecurity")} <ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader title={t("dashboard.recentQuestions")} sub={t("dashboard.recentQuestionsSub")} action={<Link href="/app/ask" className="inline-flex min-h-[44px] items-center text-sm font-medium text-brand hover:text-brand-dark">{t("dashboard.openAsk")}</Link>} />
          <div className="divide-y divide-slate-100">
            {MOCK_ANSWERS.slice(0, 4).map((a) => (
              <Link key={a.id} href="/app/ask" className="flex items-start gap-3 px-5 py-3.5 hover:bg-slate-50">
                <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{a.question}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{a.provisions[0].act} · {a.provisions[0].section} · {t("dashboard.sourcesCount", { count: a.sources.length })}</p>
                </div>
                <Badge tone="green" className="ms-auto shrink-0">{t("dashboard.verified")}</Badge>
              </Link>
            ))}
          </div>
        </Card>
        <Card className="min-w-0">
          <CardHeader title={t("nav.notifications")} sub={t("dashboard.notificationsSub")} action={<Link href="/app/notifications" className="inline-flex min-h-[44px] items-center text-sm font-medium text-brand hover:text-brand-dark">{t("common.viewAll")}</Link>} />
          <div className="divide-y divide-slate-100">
            {notifications.slice(0, 4).map((n) => (
              <div key={n.id} className="flex gap-3 px-5 py-3.5">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-slate-300" : "bg-brand"}`} />
                <div><p className="text-sm font-medium text-slate-900">{n.title}</p><p className="mt-0.5 text-xs leading-relaxed text-slate-500">{n.body}</p><p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400"><Clock className="h-3 w-3" />{n.time}</p></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader title={t("dashboard.recentDocuments")} sub={t("dashboard.recentDocumentsSub")} action={<Link href="/app/documents" className="inline-flex min-h-[44px] items-center text-sm font-medium text-brand hover:text-brand-dark">{t("dashboard.openDocuments")}</Link>} />
          <div className="divide-y divide-slate-100">
            {SAMPLE_DOCS.slice(0, 3).map((d) => (
              <Link key={d.id} href="/app/documents" className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
                <FileText className="h-4 w-4 shrink-0 text-ink-700" />
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-900">{d.name}</p><p className="text-xs text-slate-500">{d.type} · {d.date}</p></div>
                <Badge tone={d.status === "Analysed" ? "green" : "slate"}>{d.status}</Badge>
              </Link>
            ))}
          </div>
        </Card>
        <Card className="min-w-0">
          <CardHeader title={t("dashboard.recentActivity")} sub={t("dashboard.recentActivitySub")} action={<Link href="/app/history" className="inline-flex min-h-[44px] items-center text-sm font-medium text-brand hover:text-brand-dark">{t("dashboard.fullHistory")}</Link>} />
          <div className="divide-y divide-slate-100">
            {SEED_ACTIVITY.slice(0, 3).map((a) => (
              <div key={a.id} className="flex gap-3 px-5 py-3.5">
                <div className="min-w-0"><p className="text-sm font-medium text-slate-900">{a.title}</p><p className="mt-0.5 text-xs text-slate-500">{a.detail}</p></div>
                <span className="ms-auto shrink-0 text-[11px] text-slate-400">{a.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

"use client";
import Link from "next/link";
import MarketingNav, { Footer } from "@/components/MarketingNav";
import { Card, Badge } from "@/components/ui/primitives";
import { ArrowRight, ShieldCheck, Search, FileText, PenLine, BadgeCheck, Bot, Scale, BookOpen, ChevronDown, CheckCircle2, Lock, Languages, FileSearch } from "lucide-react";
import { MOCK_ANSWERS } from "@/lib/data";
import { useLanguage } from "@/lib/i18n";
import PublicRedirect from "@/components/PublicRedirect";
import { PUBLIC_SITE_HIDDEN } from "@/lib/site";

export default function Home() {
  const { t } = useLanguage();
  // Temporary (2026-12-08): public site hidden — redirect to the app.
  // Set PUBLIC_SITE_HIDDEN=false in lib/site.ts to unhide this page.
  if (PUBLIC_SITE_HIDDEN) return <PublicRedirect />;
  const a = MOCK_ANSWERS[0];

  const FEATURES = [
    { icon: Search, title: t("home.features.f1t"), body: t("home.features.f1b") },
    { icon: ShieldCheck, title: t("home.features.f2t"), body: t("home.features.f2b") },
    { icon: Bot, title: t("home.features.f3t"), body: t("home.features.f3b") },
    { icon: FileSearch, title: t("home.features.f4t"), body: t("home.features.f4b") },
    { icon: PenLine, title: t("home.features.f5t"), body: t("home.features.f5b") },
    { icon: BadgeCheck, title: t("home.features.f6t"), body: t("home.features.f6b") },
  ];

  const STEPS = [
    { n: "01", title: t("home.steps.s1t"), body: t("home.steps.s1b") },
    { n: "02", title: t("home.steps.s2t"), body: t("home.steps.s2b") },
    { n: "03", title: t("home.steps.s3t"), body: t("home.steps.s3b") },
    { n: "04", title: t("home.steps.s4t"), body: t("home.steps.s4b") },
  ];

  const FAQS = [
    { q: t("home.faq.q1"), a: t("home.faq.a1") },
    { q: t("home.faq.q2"), a: t("home.faq.a2") },
    { q: t("home.faq.q3"), a: t("home.faq.a3") },
    { q: t("home.faq.q4"), a: t("home.faq.a4") },
    { q: t("home.faq.q5"), a: t("home.faq.a5") },
  ];

  const PROBLEMS = [
    { label: t("home.problems.eviction"), q: t("home.problems.evictionQ") },
    { label: t("home.problems.fir"), q: t("home.problems.firQ") },
    { label: t("home.problems.refund"), q: t("home.problems.refundQ") },
    { label: t("home.problems.cheque"), q: t("home.problems.chequeQ") },
  ];

  const SECURITY_POINTS = [
    t("home.security.p1"),
    t("home.security.p2"),
    t("home.security.p3"),
    t("home.security.p4"),
  ];

  const SECURITY_ROWS = [
    { t: t("home.security.r1t"), s: t("home.security.r1s", { risk: 92 }), tone: "red" as const },
    { t: t("home.security.r2t"), s: t("home.security.r2s", { risk: 88 }), tone: "red" as const },
    { t: t("home.security.r3t"), s: t("home.security.r3s", { risk: 64 }), tone: "amber" as const },
    { t: t("home.security.r4t"), s: t("home.security.r4s", { risk: 4 }), tone: "green" as const },
  ];

  return (
    <div className="min-h-screen bg-white">
      <MarketingNav />
      {/* Hero */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <Badge tone="navy" className="mb-5"><Lock className="h-3 w-3" /> {t("home.hero.badge")}</Badge>
            <h1 className="font-display text-3xl font-semibold leading-[1.12] tracking-tight text-ink-900 sm:text-4xl lg:text-5xl">
              {t("home.hero.titlePrefix")}<span className="text-brand">{t("home.hero.titleVerified")}</span>{t("home.hero.titleMid")}<span className="text-brand">{t("home.hero.titleSecured")}</span>{t("home.hero.titleSuffix")}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              {t("home.hero.sub")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/app/ask" className="inline-flex h-11 items-center gap-2 rounded-md bg-brand px-5 text-sm font-medium text-white hover:bg-brand-dark">{t("home.hero.askCta")} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
              <Link href="/how-it-works" className="inline-flex h-11 items-center gap-2 rounded-md border border-line bg-white px-5 text-sm font-medium text-slate-800 hover:bg-slate-50">{t("home.hero.howCta")}</Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-600">
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-brand" /> {t("home.hero.stat1")}</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-brand" /> {t("home.hero.stat2")}</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-brand" /> {t("home.hero.stat3")}</span>
            </div>
            <div className="mt-8">
              <p className="text-sm font-semibold text-slate-900">{t("home.problems.title")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {PROBLEMS.map((p) => (
                  <Link key={p.label} href={`/app/ask?q=${encodeURIComponent(p.q)}`} className="inline-flex h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-medium text-slate-700 hover:border-brand hover:text-brand-dark">{p.label}</Link>
                ))}
              </div>
            </div>
          </div>
          {/* App preview */}
          <div>
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line bg-ink-900 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2 text-white"><Scale className="h-4 w-4 shrink-0" /><span className="truncate text-sm font-semibold">{t("home.preview.title")}</span></div>
                <Badge tone="green" className="shrink-0"><ShieldCheck className="h-3 w-3" /> {t("home.preview.securityClear")}</Badge>
              </div>
              <div className="p-5">
                <p className="text-sm font-medium text-slate-900">“{a.question}”</p>
                <div className="mt-4 rounded-md border border-line bg-slate-50 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">{t("home.preview.directAnswer")}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{a.direct.slice(0, 260)}…</p>
                </div>
                <div className="mt-3 space-y-2">
                  {a.provisions.slice(0, 2).map((p) => (
                    <div key={p.section} className="flex items-start gap-3 rounded-md border border-line px-3 py-2.5">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-ink-700" />
                      <div className="min-w-0 break-words text-xs"><span className="font-semibold text-slate-900">{p.act} — {p.section}</span><span className="text-slate-500"> · {p.title}</span></div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand" /> {t("home.preview.verifiedBy")}</span>
                  <span>·</span><span>{t("home.preview.sourcesCited")}</span>
                  <span>·</span><span className="flex items-center gap-1"><Languages className="h-3.5 w-3.5" /> {t("home.preview.urduAvailable")}</span>
                </div>
              </div>
            </Card>
            <div className="mt-4 rounded-md border border-line bg-white px-4 py-3 shadow-card">
              <p className="text-xs font-semibold text-slate-900">{t("home.preview.blockedTitle")}</p>
              <p className="mt-0.5 text-xl font-bold text-ink-900">22 <span className="text-xs font-normal text-slate-500">{t("home.preview.blockedSub", { count: "172" })}</span></p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">{t("home.features.eyebrow")}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">{t("home.features.title")}</h2>
          <p className="mt-3 text-slate-600">{t("home.features.sub")}</p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-ink-900 text-white"><f.icon className="h-5 w-5" /></div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">{t("home.steps.eyebrow")}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">{t("home.steps.title")}</h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.n} className="relative rounded-lg border border-line bg-white p-6">
                <p className="font-display text-3xl font-semibold text-brand">{s.n}</p>
                <h3 className="mt-3 text-base font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/how-it-works" className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:text-brand-dark">{t("home.steps.readMore")} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
          </div>
        </div>
      </section>

      {/* Security strip */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-red-700">{t("home.security.eyebrow")}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">{t("home.security.title")}</h2>
            <p className="mt-4 leading-relaxed text-slate-600">{t("home.security.body")}</p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              {SECURITY_POINTS.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />{pt}</li>
              ))}
            </ul>
            <Link href="/app/security" className="mt-7 inline-flex h-11 items-center gap-2 rounded-md bg-ink-900 px-4 text-sm font-medium text-white hover:bg-ink-800">{t("home.security.tryCta")} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
          </div>
          <Card className="overflow-hidden">
            <div className="border-b border-line px-5 py-4"><h3 className="text-sm font-semibold text-slate-900">{t("home.security.cardTitle")}</h3></div>
            <div className="divide-y divide-slate-100">
              {SECURITY_ROWS.map((r) => (
                <div key={r.t} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <span className="min-w-0 break-words text-sm text-slate-800">{r.t}</span>
                  <Badge tone={r.tone} className="shrink-0">{r.s}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-paper">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">{t("home.faq.title")}</h2>
          <div className="mt-8 divide-y divide-slate-200 rounded-lg border border-line bg-white">
            {FAQS.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900"><span className="min-w-0 break-words">{f.q}</span><ChevronDown className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" /></summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ink-900">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl lg:text-4xl">{t("home.cta.title")}</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">{t("home.cta.sub")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/app" className="inline-flex h-11 items-center gap-2 rounded-md bg-brand px-5 text-sm font-medium text-white hover:bg-brand-dark">{t("nav.openApp")} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
            <Link href="/auth/sign-up" className="inline-flex h-11 items-center rounded-md border border-white/30 px-5 text-sm font-medium text-white hover:bg-white/10">{t("nav.signUp")}</Link>
          </div>
          <p className="mt-5 text-xs text-slate-500">{t("home.cta.note")}</p>
        </div>
      </section>
      <Footer />
    </div>
  );
}

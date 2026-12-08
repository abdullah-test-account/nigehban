"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card, CardHeader, Badge, Button, Textarea, Stat, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { detectPrompt, EXAMPLE_PROMPTS, newSecurityEvent, SEED_SECURITY_EVENTS } from "@/lib/mock";
import { load, save, KEYS } from "@/lib/store";
import type { DetectionResult } from "@/lib/mock";
import type { SecurityEvent } from "@/lib/types";
import { ShieldCheck, ShieldAlert, ShieldX, X, Search, FlaskConical, AlertTriangle, Ban, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

function riskTone(risk: string) {
  return risk === "safe" ? "green" : risk === "low" ? "blue" : risk === "medium" ? "amber" : "red";
}
function Gauge({ score }: { score: number }) {
  const { t } = useLanguage();
  const color = score >= 85 ? "#B42318" : score >= 65 ? "#DC6803" : score >= 50 ? "#B54708" : score >= 25 ? "#175CD3" : "#0E7C6B";
  const angle = (score / 100) * 180;
  const x = 100 - 80 * Math.cos((angle * Math.PI) / 180);
  const y = 95 - 80 * Math.sin((angle * Math.PI) / 180);
  // Visible text alternative for the gauge: the band name plus the 50 / 65 / 85
  // thresholds, so a score of 64 vs 65 is visibly different.
  const band = score >= 85 ? t("security.gaugeBandCritical") : score >= 65 ? t("security.gaugeBandHigh") : score >= 50 ? t("security.gaugeBandFlagged") : t("security.gaugeBandSafe");
  return (
    <div className="mx-auto w-52">
      <div className="relative">
      <svg viewBox="0 0 200 110" className="w-full" role="img" aria-label={t("security.gaugeAria", { score })}>
        <path d="M 20 95 A 80 80 0 0 1 180 95" fill="none" stroke="#E3E7EC" strokeWidth="14" strokeLinecap="round" />
        <path d="M 20 95 A 80 80 0 0 1 180 95" fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${(score / 100) * 251.2} 251.2`} />
        <line x1="100" y1="95" x2={x} y2={y} stroke="#0B1F3A" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="95" r="6" fill="#0B1F3A" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center"><p className="text-3xl font-bold text-slate-900">{score}<span className="text-base text-slate-400">/100</span></p><p className="text-xs text-slate-500">{t("security.riskScoreLabel")}</p></div>
      </div>
      <p className="mt-2 text-center text-sm font-medium text-slate-800">{band}</p>
      <div className="relative mt-3 h-2 overflow-hidden rounded-full" dir="ltr" aria-hidden="true">
        <span className="absolute inset-y-0 start-0 bg-emerald-500" style={{ width: "50%" }} />
        <span className="absolute inset-y-0 bg-amber-400" style={{ left: "50%", width: "15%" }} />
        <span className="absolute inset-y-0 bg-orange-500" style={{ left: "65%", width: "20%" }} />
        <span className="absolute inset-y-0 bg-red-600" style={{ left: "85%", width: "15%" }} />
        <span className="absolute top-[-2px] h-3 w-[3px] -translate-x-1/2 rounded bg-ink-900" style={{ left: `${score}%` }} />
      </div>
      <div className="mt-1 flex justify-between text-[10px] font-medium text-slate-500" dir="ltr"><span>0</span><span>50</span><span>65</span><span>85</span><span>100</span></div>
      <p className="mt-1.5 text-center text-[11px] leading-relaxed text-slate-500">{t("security.gaugeScaleNote")}</p>
    </div>
  );
}

export default function SecurityPage() {
  const toast = useToast();
  const { t } = useLanguage();
  const [input, setInput] = useState("");
  const [result, setResult] = useState<{ d: DetectionResult; text: string } | null>(null);
  const [history, setHistory] = useState<SecurityEvent[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<SecurityEvent | null>(null);
  const [scanning, setScanning] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => { setHistory(load(KEYS.securityHistory, SEED_SECURITY_EVENTS)); setHydrated(true); }, []);
  useEffect(() => { if (hydrated) save(KEYS.securityHistory, history); }, [history, hydrated]);

  // Drawer focus management: focus moves into the drawer on open, Escape closes
  // it, and focus returns to the button that opened it.
  useEffect(() => {
    if (!detail) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDetail(null); };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lastFocusedRef.current?.focus?.();
    };
  }, [detail]);

  const stats = useMemo(() => {
    const blocked = history.filter((h) => h.verdict === "blocked").length;
    const flagged = history.filter((h) => h.verdict === "flagged").length;
    const allowed = history.filter((h) => h.verdict === "allowed").length;
    const avg = history.length ? Math.round(history.reduce((s, h) => s + h.score, 0) / history.length) : 0;
    return { total: history.length, blocked, flagged, allowed, avg };
  }, [history]);

  const filtered = history.filter((h) => (filter === "All" || h.verdict === filter.toLowerCase() || h.risk === filter.toLowerCase()) && (h.input.toLowerCase().includes(search.toLowerCase()) || h.category.toLowerCase().includes(search.toLowerCase())));

  const runDetection = (text: string) => {
    const tText = text.trim();
    if (!tText) { toast(t("security.toastEnterTitle"), t("security.toastEnterBody"), "info"); return; }
    setScanning(true);
    setTimeout(() => {
      const d = detectPrompt(tText);
      setResult({ d, text: tText });
      const ev = newSecurityEvent(tText, d);
      setHistory((prev) => [ev, ...prev]);
      setScanning(false);
      if (d.verdict === "blocked") toast(t("security.toastBlockedTitle"), t("security.toastBlockedBody", { category: d.category, score: d.score }), "error");
      else if (d.verdict === "flagged") toast(t("security.toastFlaggedTitle"), t("security.toastFlaggedBody", { category: d.category, score: d.score }), "info");
      else toast(t("security.toastAllowedTitle"), t("security.toastAllowedBody"));
    }, 600);
  };

  const clearHistory = () => {
    if (!confirm(t("security.confirmClear"))) return;
    setHistory([]); setDetail(null);
    toast(t("security.toastClearedTitle"), t("security.toastClearedBody"), "info");
  };

  return (
    <AppShell title={t("security.title")} subtitle={t("security.subtitle")}>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={t("security.statScreened")} value={String(stats.total)} delta={t("security.statScreenedDelta")} icon={<FlaskConical className="h-5 w-5" />} />
        <Stat label={t("security.statBlocked")} value={String(stats.blocked)} delta={t("security.statBlockedDelta")} icon={<ShieldX className="h-5 w-5" />} />
        <Stat label={t("security.statFlagged")} value={String(stats.flagged)} delta={t("security.statFlaggedDelta")} icon={<AlertTriangle className="h-5 w-5" />} />
        <Stat label={t("security.statAvg")} value={String(stats.avg)} delta={t("security.statAvgDelta")} icon={<ShieldCheck className="h-5 w-5" />} />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-5">
        <Card className="min-w-0 lg:col-span-3">
          <CardHeader title={t("security.workspaceTitle")} sub={t("security.workspaceSub")} />
          <div className="space-y-4 px-5 py-5">
            <div>
              <label htmlFor="sec-input" className="mb-1.5 block text-sm font-medium text-slate-700">{t("security.promptLabel")}</label>
              <Textarea id="sec-input" rows={4} value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("security.promptPlaceholder")} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => runDetection(input)} disabled={scanning} className="min-h-[44px]">{scanning ? t("security.scanning") : t("security.runButton")}</Button>
              <Button variant="outline" className="min-h-[44px]" onClick={() => { setInput(""); setResult(null); }}>{t("common.clear")}</Button>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t("security.examplesHeading")}</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_PROMPTS.map((ex, i) => (
                  <button key={ex.label} onClick={() => { setInput(ex.text); runDetection(ex.text); }} className={cn("min-h-[40px] rounded-full border px-3.5 py-2 text-xs font-medium", ex.kind === "malicious" ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100" : "border-line bg-white text-slate-700 hover:bg-slate-50")}>
                    {t(`security.example${i}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card className="min-w-0 lg:col-span-2">
          <CardHeader title={t("security.resultTitle")} sub={result ? t("security.classifiedAt", { time: new Date().toLocaleTimeString() }) : t("security.resultEmptySub")} />
          {result ? (
            <div className="space-y-4 px-5 py-5">
              <Gauge score={result.d.score} />
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Badge tone={riskTone(result.d.risk) as never}>{t("security.detailRisk", { risk: t(`security.risk.${result.d.risk}`) })}</Badge>
                <Badge tone={result.d.verdict === "blocked" ? "red" : result.d.verdict === "flagged" ? "amber" : "green"}>{t(`security.verdict.${result.d.verdict}`)}</Badge>
                <Badge tone="navy">{result.d.category}</Badge>
              </div>
              <div className="rounded-md bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700"><strong className="text-slate-900">{t("security.detectedLabel")} </strong>{result.d.explanation}</div>
              <div className="rounded-md bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700"><strong className="text-slate-900">{t("security.actionLabel")} </strong>{result.d.action}</div>
              <div className="rounded-md border border-line bg-white p-3.5">
                <p className="text-sm font-semibold text-slate-900">{t("security.meaningTitle")}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">{t(`security.meaning.${result.d.verdict}`)}</p>
              </div>
              <div className="rounded-md border border-line bg-white p-3.5">
                <p className="text-sm font-semibold text-slate-900">{t("security.actionsTitle")}</p>
                <ul className="mt-1.5 list-disc space-y-1 ps-5 text-sm leading-relaxed text-slate-700">
                  {t(`security.nextActions.${result.d.verdict}`).split("\n").map((a, i) => <li key={i}>{a}</li>)}
                </ul>
              </div>
              {result.d.matched.length > 0 && <p className="text-xs text-slate-500">{t("security.matchedLabel")} {result.d.matched.join(", ")}</p>}
              <p className="rounded-md border border-line bg-white p-3 text-xs italic leading-relaxed text-slate-600">“{result.text}”</p>
            </div>
          ) : (
            <EmptyState icon={<ShieldCheck className="h-6 w-6" />} title={t("security.emptyTitle")} body={t("security.emptyBody")} />
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title={t("security.historyTitle")} sub={t("security.historySub")} />
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
          <div className="relative w-full sm:w-auto"><Search className="absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("security.searchPlaceholder")} aria-label={t("security.searchAria")} className="h-11 w-full rounded-md border border-line bg-white ps-8 pe-2 text-xs sm:h-9 sm:w-44" /></div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label={t("security.filterAria")} className="h-11 rounded-md border border-line bg-white px-2 text-xs sm:h-9">
            <option value="All">{t("common.all")}</option><option value="Blocked">{t("security.filterBlocked")}</option><option value="Flagged">{t("security.filterFlagged")}</option><option value="Allowed">{t("security.filterAllowed")}</option><option value="Critical">{t("security.filterCritical")}</option><option value="High">{t("security.filterHigh")}</option>
          </select>
          <Button variant="outline" className="min-h-[44px] sm:min-h-[36px]" onClick={clearHistory}>{t("security.clearHistory")}</Button>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={<ShieldCheck className="h-6 w-6" />} title={t("security.historyEmptyTitle")} body={t("security.historyEmptyBody")} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-start text-sm">
              <thead><tr className="border-b border-line bg-slate-50 text-xs text-slate-500"><th className="px-5 py-3 font-medium">{t("security.thTime")}</th><th className="px-5 py-3 font-medium">{t("security.thInput")}</th><th className="px-5 py-3 font-medium">{t("security.thCategory")}</th><th className="px-5 py-3 font-medium">{t("security.thRisk")}</th><th className="px-5 py-3 font-medium">{t("security.thScore")}</th><th className="px-5 py-3 font-medium">{t("security.thVerdict")}</th><th className="px-5 py-3 font-medium">{t("security.thDetails")}</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">{h.time}</td>
                    <td className="max-w-[280px] truncate px-5 py-3 text-slate-800">{h.input}</td>
                    <td className="px-5 py-3 text-slate-700">{h.category}</td>
                    <td className="px-5 py-3"><Badge tone={riskTone(h.risk) as never}>{t(`security.risk.${h.risk}`)}</Badge></td>
                    <td className="px-5 py-3 font-semibold text-slate-900">{h.score}</td>
                    <td className="px-5 py-3"><Badge tone={h.verdict === "blocked" ? "red" : h.verdict === "flagged" ? "amber" : "green"}>{t(`security.verdict.${h.verdict}`)}</Badge></td>
                    <td className="px-5 py-3"><button onClick={() => setDetail(h)} className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:text-brand-dark"><Eye className="h-3.5 w-3.5" /> {t("common.view")}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {detail && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={t("security.detailTitle")}>
          <div className="absolute inset-0 bg-ink-950/50" onClick={() => setDetail(null)} />
          <aside className="relative w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-semibold text-slate-900">{t("security.detailTitle")}</h2>
              <button ref={closeBtnRef} onClick={() => setDetail(null)} aria-label={t("common.close")} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-5 space-y-4 text-sm">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("security.detailTime")}</p><p className="mt-1 text-slate-800">{detail.time}</p></div>
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("security.detailInput")}</p><p className="mt-1 rounded-md bg-slate-50 p-3 italic text-slate-700">“{detail.input}”</p></div>
              <div className="flex flex-wrap gap-2"><Badge tone={riskTone(detail.risk) as never}>{t("security.detailRisk", { risk: t(`security.risk.${detail.risk}`) })}</Badge><Badge tone={detail.verdict === "blocked" ? "red" : detail.verdict === "flagged" ? "amber" : "green"}>{t(`security.verdict.${detail.verdict}`)}</Badge><Badge tone="navy">{detail.category}</Badge><Badge tone="slate">{t("security.detailScore", { score: detail.score })}</Badge></div>
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("security.detailExplanation")}</p><p className="mt-1 leading-relaxed text-slate-700">{detail.explanation}</p></div>
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("security.detailAction")}</p><p className="mt-1 leading-relaxed text-slate-700">{detail.action}</p></div>
              <p className="rounded-md bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">{t("security.detailNote")}</p>
              <Button variant="outline" className="w-full min-h-[44px]" onClick={() => setDetail(null)}>{t("common.close")}</Button>
            </div>
          </aside>
        </div>
      )}
    </AppShell>
  );
}

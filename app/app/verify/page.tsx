"use client";
import { useState } from "react";
import AppShell from "@/components/AppShell";
import { Card, CardHeader, Badge, Button, Textarea, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { verifyAnswer, SAMPLE_VERIFY_TEXT } from "@/lib/mock";
import type { VerifyResult } from "@/lib/mock";
import { downloadFile, logActivity } from "@/lib/store";
import { BadgeCheck, CheckCircle2, AlertTriangle, XCircle, HelpCircle, Download, Loader2, FileSearch, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

function statusIcon(s: string) {
  if (s === "supported") return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
  if (s === "partial") return <AlertTriangle className="h-4 w-4 text-amber-600" />;
  if (s === "unsupported") return <XCircle className="h-4 w-4 text-red-600" />;
  return <HelpCircle className="h-4 w-4 text-slate-500" />;
}

// verifyAnswer returns overall status as an English display string; map it to a translation key.
const OVERALL_STATUS_KEY: Record<string, "supported" | "partial" | "review" | "unsupported"> = {
  Supported: "supported",
  "Partially Supported": "partial",
  "Requires Review": "review",
  Unsupported: "unsupported",
};

export default function VerifyPage() {
  const toast = useToast();
  const { t, locale } = useLanguage();
  const [text, setText] = useState("");
  const [refs, setRefs] = useState("");
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [verifying, setVerifying] = useState(false);

  const statusBadge = (s: string) => {
    const map: Record<string, "green" | "amber" | "red" | "slate"> = { supported: "green", partial: "amber", unsupported: "red", review: "slate" };
    return <Badge tone={map[s]}>{t(`verify.claimStatus.${s}`)}</Badge>;
  };

  const tooShort = text.trim().length < 40;
  const charsNeeded = 40 - text.trim().length;

  const run = () => {
    if (text.trim().length < 40) { toast(t("verify.toastShortTitle"), t("verify.toastShortBody"), "error"); return; }
    setVerifying(true);
    setTimeout(() => {
      const r = verifyAnswer(text);
      setResult(r);
      setVerifying(false);
      logActivity({ kind: "Verification", title: "Verification: answer checked", detail: `${r.claims.filter((c) => c.status === "supported").length} of ${r.claims.length} claims supported · Score ${r.score}` });
      toast(t("verify.toastDoneTitle"), t("verify.toastDoneBody", { supported: r.claims.filter((c) => c.status === "supported").length, total: r.claims.length, score: r.score }));
    }, 1200);
  };

  const exportReport = () => {
    if (!result) return;
    const body = `NIGEHBAN: VERIFICATION REPORT (DEMO)\n\nOverall status: ${result.status}\nVerification score: ${result.score}/100\nCitation accuracy: ${result.citationAccuracy}%\n\nSUBMITTED ANSWER\n${text}\n\nREFERENCES PROVIDED\n${refs || "None provided"}\n\nCLAIM-BY-CLAIM BREAKDOWN\n${result.claims.map((c, i) => `${i + 1}. [${c.status.toUpperCase()}] ${c.text}\n   Source: ${c.source}\n   Note: ${c.note}`).join("\n\n")}\n\nSUGGESTED CORRECTIONS\n${result.corrections.map((c) => `- ${c}`).join("\n")}\n\nDisclaimer: simulated verification against a demonstration corpus, not legal validation.`;
    downloadFile("verification-report.txt", body);
    toast(t("verify.toastExportedTitle"), t("verify.toastExportedBody"));
  };

  const counts = result ? {
    supported: result.claims.filter((c) => c.status === "supported").length,
    partial: result.claims.filter((c) => c.status === "partial").length,
    unsupported: result.claims.filter((c) => c.status === "unsupported").length,
    review: result.claims.filter((c) => c.status === "review").length,
  } : null;

  return (
    <AppShell title={t("verify.title")} subtitle={t("verify.subtitle")}>
      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader title={t("verify.inputTitle")} sub={t("verify.inputSub")} />
          <div className="space-y-4 px-5 py-5">
            <div>
              <label htmlFor="v-text" className="mb-1.5 block text-sm font-medium text-slate-700">{t("verify.answerLabel")}</label>
              <Textarea id="v-text" rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("verify.answerPlaceholder")} />
              <p className="mt-1 text-xs text-slate-500">{t("verify.chars", { n: text.length })}</p>
            </div>
            <div>
              <label htmlFor="v-refs" className="mb-1.5 block text-sm font-medium text-slate-700">{t("verify.refsLabel")}</label>
              <Textarea id="v-refs" rows={3} value={refs} onChange={(e) => setRefs(e.target.value)} placeholder={t("verify.refsPlaceholder")} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button className="min-h-11" onClick={run} disabled={verifying || tooShort}>{verifying ? <><Loader2 className="h-4 w-4 animate-spin" /> {t("verify.verifying")}</> : <><BadgeCheck className="h-4 w-4" /> {t("verify.runButton")}</>}</Button>
              {tooShort && !verifying && <p className="text-xs text-slate-500" role="status">{t("verify.tooShort", { n: charsNeeded })}</p>}
              <Button variant="outline" className="min-h-11" onClick={() => { setText(SAMPLE_VERIFY_TEXT); setRefs("PPC Section 489-F; CrPC Section 154; PECA 2016 Section 20; Punjab Consumer Protection Act 2005"); toast(t("verify.toastSampleTitle"), t("verify.toastSampleBody"), "info"); }}>{t("verify.sampleButton")}</Button>
              <Button variant="outline" className="min-h-11" onClick={() => { setText(""); setRefs(""); setResult(null); }}>{t("common.clear")}</Button>
            </div>
            <p className="rounded-md bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">{t("verify.sampleNote")}</p>
          </div>
        </Card>

        <div className="min-w-0 lg:col-span-3">
          {!result ? (
            <div className="space-y-5">
              <Card><EmptyState icon={<FileSearch className="h-6 w-6" />} title={t("verify.emptyTitle")} body={t("verify.emptyBody")} action={<Button className="min-h-11" onClick={() => { setText(SAMPLE_VERIFY_TEXT); setRefs("PPC Section 489-F; CrPC Section 154; PECA 2016 Section 20"); toast(t("verify.toastSampleTitle"), t("verify.toastSampleBody"), "info"); }}>{t("verify.trySample")}</Button>} /></Card>
              <Card>
                <CardHeader title={t("verify.emptyGuideTitle")} />
                <ol className="list-decimal space-y-2 px-8 py-4 text-sm leading-relaxed text-slate-700">
                  <li>{t("verify.emptyGuide1")}</li>
                  <li>{t("verify.emptyGuide2")}</li>
                  <li>{t("verify.emptyGuide3")}</li>
                </ol>
              </Card>
            </div>
          ) : (
            <div className="space-y-5">
              {locale === "ur" && <p className="rounded-md bg-slate-50 px-4 py-2.5 text-xs leading-relaxed text-slate-600">{t("verify.verifyNote")}</p>}
              <Card>
                <div className="flex flex-wrap items-center gap-5 px-5 py-5">
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#E3E7EC" strokeWidth="9" />
                      <circle cx="50" cy="50" r="42" fill="none" stroke={result.score >= 80 ? "#0E7C6B" : result.score >= 50 ? "#B54708" : "#B42318"} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(result.score / 100) * 263.9} 263.9`} />
                    </svg>
                    <span className="text-xl font-bold text-slate-900">{result.score}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("verify.overallLabel")}</p>
                    <h2 className="mt-1 text-xl font-semibold text-slate-900">{t(`verify.status.${OVERALL_STATUS_KEY[result.status] ?? "review"}`)}</h2>
                    <p className="mt-1 text-sm text-slate-600">{t("verify.citationAccuracy")} <strong className="text-slate-900">{result.citationAccuracy}%</strong> · {t("verify.claimsChecked", { n: result.claims.length })}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{(() => {
                      const flagged = result.claims.length - counts!.supported;
                      const s = flagged === 1 ? "" : "s";
                      if (result.score >= 80) return t("verify.scorePlainHigh", { score: result.score, n: flagged, s });
                      if (result.score >= 50) return t("verify.scorePlainMed", { score: result.score, n: flagged, s });
                      return t("verify.scorePlainLow", { score: result.score, n: flagged, s });
                    })()}</p>
                  </div>
                  <Button variant="outline" className="min-h-11" onClick={exportReport}><Download className="h-4 w-4" /> {t("common.export")}</Button>
                </div>
                <div className="grid grid-cols-2 gap-px border-t border-line bg-slate-100 sm:grid-cols-4">
                  {[
                    { key: "supported", n: counts!.supported, cls: "text-emerald-700" },
                    { key: "partial", n: counts!.partial, cls: "text-amber-700" },
                    { key: "unsupported", n: counts!.unsupported, cls: "text-red-700" },
                    { key: "review", n: counts!.review, cls: "text-slate-600" },
                  ].map((c) => (
                    <div key={c.key} className="bg-white px-4 py-3 text-center"><p className={cn("text-2xl font-bold", c.cls)}>{c.n}</p><p className="mt-0.5 text-xs text-slate-500">{t(`verify.claimStatus.${c.key}`)}</p></div>
                  ))}
                </div>
              </Card>

              <Card>
                <CardHeader title={t("verify.refsTitle")} />
                <div className="px-5 py-4">
                  {refs.trim() ? (
                    <ul className="list-disc space-y-1.5 ps-5 text-sm leading-relaxed text-slate-700">
                      {refs.split(/[\n;]+/).map((r) => r.trim()).filter(Boolean).map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  ) : (
                    <p className="text-sm leading-relaxed text-slate-600">{t("verify.refsNone")}</p>
                  )}
                </div>
              </Card>

              <Card>
                <CardHeader title={t("verify.breakdownTitle")} sub={t("verify.breakdownSub")} />
                <div className="divide-y divide-slate-100">
                  {result.claims.map((c, i) => (
                    <div key={i} className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        {statusIcon(c.status)}
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-medium leading-relaxed text-slate-900">{c.text}</p>
                          <p className="mt-1 break-words text-xs text-slate-500">{t("verify.sourceLabel")} {c.source}</p>
                          <p className="mt-1 break-words text-xs leading-relaxed text-slate-600">{c.note}</p>
                        </div>
                        {statusBadge(c.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <CardHeader title={t("verify.correctionsTitle")} sub={t("verify.correctionsSub")} />
                <ul className="space-y-2.5 px-5 py-4">
                  {result.corrections.map((c, i) => (
                    <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-700"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />{c}</li>
                  ))}
                </ul>
              </Card>
              <p className="rounded-md bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900"><strong>{t("verify.disclaimerTitle")}</strong> {t("verify.disclaimerBody")}</p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

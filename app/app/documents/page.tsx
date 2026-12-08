"use client";
import { useEffect, useRef, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card, CardHeader, Badge, Button, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { SAMPLE_DOCS, ANALYSIS_DATA, DEFAULT_ANALYSIS } from "@/lib/data";
import { detectPrompt } from "@/lib/mock";
import { load, save, KEYS, fmtDate, logActivity } from "@/lib/store";
import type { AnalysisResult } from "@/lib/types";
import { Upload, FileText, FileCheck, AlertTriangle, Clock, Download, Bookmark, Loader2, ShieldCheck, FileQuestion, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

interface UploadedDoc { id: string; name: string; type: string; size: string; date: string; status: string; }

export default function DocumentsPage() {
  const toast = useToast();
  const { t, locale } = useLanguage();
  const [docs, setDocs] = useState<UploadedDoc[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [history, setHistory] = useState<{ id: string; name: string; time: string; risks: number }[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [docNames, setDocNames] = useState<Record<string, string>>({});
  const [savedOrExported, setSavedOrExported] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDocs(SAMPLE_DOCS.map((d) => ({ id: d.id, name: d.name, type: d.type, size: d.size, date: d.date, status: d.status })));
    setHistory(load("nigehban-doc-history", [
      { id: "rent-agreement", name: "Residential Rent Agreement: Lahore", time: "2 Dec 2026, 11:24", risks: 2 },
      { id: "employment-contract", name: "Employment Contract: Marketing Executive", time: "28 Nov 2026, 12:05", risks: 1 },
      { id: "legal-notice", name: "Legal Notice: Cheque Dishonour (489-F)", time: "25 Nov 2026, 15:40", risks: 1 },
    ]));
    setSavedIds(load("nigehban-saved-docs", []));
    setDocNames(load("nigehban-saved-doc-names", {}));
  }, []);
  useEffect(() => { save("nigehban-doc-history", history); }, [history]);
  useEffect(() => { save("nigehban-saved-docs", savedIds); }, [savedIds]);
  useEffect(() => { save("nigehban-saved-doc-names", docNames); }, [docNames]);

  const isUploaded = (doc: UploadedDoc) => doc.id.startsWith("upload-");
  // Progress through the 5 steps: 0 Upload, 1 Review details, 2 Analyse,
  // 3 Explore findings, 4 Download/Save.
  const stepIdx = !activeId ? 0 : savedOrExported ? 4 : analysis ? 3 : analyzing ? 2 : 1;

  const analyse = (doc: UploadedDoc) => {
    setActiveId(doc.id);
    setAnalyzing(true);
    setAnalysis(null);
    setSavedOrExported(false);
    const det = detectPrompt(doc.name);
    setTimeout(() => {
      // Uploaded files are never read in this demo: they always get the
      // clearly-labelled sample analysis, never a preview that invents
      // clause text under the user's filename.
      const result = isUploaded(doc) ? DEFAULT_ANALYSIS : ANALYSIS_DATA[doc.id] || DEFAULT_ANALYSIS;
      setAnalysis(result);
      setAnalyzing(false);
      const risks = result.clauses.filter((c) => c.risk === "risk").length;
      setHistory((prev) => [{ id: doc.id, name: doc.name, time: fmtDate(new Date()), risks }, ...prev.filter((h) => h.id !== doc.id)]);
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? { ...d, status: "Analysed" } : d)));
      logActivity({ kind: "Document", title: doc.name, detail: isUploaded(doc) ? "Sample analysis shown: this demo does not read uploaded files" : `Analysis complete · ${risks} risky clause${risks === 1 ? "" : "s"} found` });
      toast(t("documents.toastAnalysisTitle"), t("documents.toastAnalysisBody", { name: doc.name, risks, s: risks === 1 ? "" : "s", scan: det.verdict === "allowed" ? t("security.verdict.allowed") : det.category }));
    }, 1400);
  };

  const selectDoc = (doc: UploadedDoc) => { setActiveId(doc.id); setAnalysis(null); setAnalyzing(false); setSavedOrExported(false); };
  const analyseHistory = (h: { id: string; name: string }) => {
    const doc = docs.find((d) => d.id === h.id);
    if (doc) analyse(doc);
    else analyse({ id: h.id, name: h.name, type: "Document", size: "", date: "", status: "Ready" });
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    if (!/\.(pdf|doc|docx|txt)$/i.test(f.name)) { toast(t("documents.toastUnsupportedTitle"), t("documents.toastUnsupportedBody"), "error"); return; }
    if (f.size > 10 * 1024 * 1024) { toast(t("documents.toastTooLargeTitle"), t("documents.toastTooLargeBody", { name: f.name, size: `${(f.size / (1024 * 1024)).toFixed(1)} MB` }), "error"); return; }
    const doc: UploadedDoc = { id: `upload-${Date.now()}`, name: f.name, type: "Uploaded Document", size: `${Math.max(1, Math.round(f.size / 1024))} KB`, date: fmtDate(new Date()).split(",")[0], status: "Ready" };
    setDocs((prev) => [doc, ...prev]);
    setDocNames((prev) => ({ ...prev, [doc.id]: doc.name }));
    setActiveId(doc.id); setAnalysis(null); setSavedOrExported(false);
    toast(t("documents.toastUploadedTitle"), t("documents.toastUploadedBody", { name: f.name }));
  };

  const activeDoc = docs.find((d) => d.id === activeId);
  const exportAnalysis = () => {
    if (!analysis || !activeDoc) return;
    const sampleLine = isUploaded(activeDoc) ? "SAMPLE ANALYSIS: this demo does not read uploaded files' text. The findings below are a sample, not an analysis of your document.\n\n" : "";
    const text = `NIGEHBAN: DOCUMENT ANALYSIS (DEMO)\n${activeDoc.name}\n\n${sampleLine}OVERVIEW\n${analysis.overview}\n\nKEY CLAUSES\n${analysis.clauses.map((c) => `- ${c.title} [${c.risk}]: ${c.text}`).join("\n")}\n\nRISKS\n${analysis.risks.map((r) => `- ${r}`).join("\n")}\n\nMISSING INFORMATION\n${analysis.missing.map((m) => `- ${m}`).join("\n")}\n\nOBSERVATIONS\n${analysis.observations.map((o) => `- ${o}`).join("\n")}\n\nSUGGESTED QUESTIONS\n${analysis.questions.map((q) => `- ${q}`).join("\n")}\n\nDisclaimer: demonstration analysis, not legal advice.`;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `analysis-${activeDoc.id}.txt`; a.click(); URL.revokeObjectURL(url);
    setSavedOrExported(true);
    toast(t("documents.toastExportedTitle"), t("documents.toastExportedBody"));
  };

  const toggleSaveDoc = () => {
    if (!activeDoc) return;
    const s = new Set(savedIds);
    if (s.has(activeDoc.id)) { s.delete(activeDoc.id); toast(t("documents.toastRemovedTitle"), t("documents.toastRemovedBody"), "info"); }
    else { s.add(activeDoc.id); setDocNames((prev) => ({ ...prev, [activeDoc.id]: activeDoc.name })); setSavedOrExported(true); logActivity({ kind: "Document", title: activeDoc.name, detail: "Document saved to Saved Items" }); toast(t("documents.toastSavedTitle"), t("documents.toastSavedBody")); }
    setSavedIds([...s]);
  };

  return (
    <AppShell title={t("documents.title")} subtitle={t("documents.subtitle")}>
      {/* 5-step indicator */}
      <ol className="mb-6 flex w-full items-center text-xs font-medium" aria-label={t("documents.stepsLabel")}>
        {[0, 1, 2, 3, 4].map((i) => (
          <li key={i} className="flex min-w-0 flex-1 items-center gap-2" aria-current={stepIdx === i ? "step" : undefined}>
            <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full", stepIdx >= i ? "bg-brand text-white" : "bg-slate-200 text-slate-500")}>{stepIdx > i ? "✓" : i + 1}</span>
            <span className={cn("min-w-0 truncate", stepIdx === i ? "text-slate-900" : "text-slate-500")}>{t(`documents.step${i}`)}</span>
            {i < 4 && <span className="mx-2 h-px min-w-4 flex-1 bg-slate-300 dark:bg-slate-600" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left: upload + list */}
        <div className="min-w-0 space-y-5">
          <Card>
            <div className="p-5">
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
                className={cn("flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors", dragOver ? "border-brand bg-brand-light" : "border-line bg-slate-50")}
              >
                <Upload className="h-8 w-8 text-brand" />
                <p className="mt-3 text-sm font-semibold text-slate-900">{t("documents.dropTitle")}</p>
                <p className="mt-1 text-xs text-slate-500">{t("documents.dropSub")}</p>
                <Button className="mt-4 min-h-11" size="sm" onClick={() => fileRef.current?.click()}>{t("documents.chooseFile")}</Button>
                <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" className="hidden" onChange={(e) => { handleFiles(e.target.files); e.target.value = ""; }} aria-label={t("documents.chooseAria")} />
              </div>
              <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-slate-500"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" /> {t("documents.securityNote")}</p>
            </div>
          </Card>
          <Card>
            <CardHeader title={t("documents.docsTitle")} sub={t("documents.docsSub")} />
            <div className="divide-y divide-slate-100">
              {docs.map((d) => (
                <div key={d.id} className={cn("flex w-full items-start gap-3 px-5 py-3.5", activeId === d.id && "bg-brand-light/50")}>
                  <button onClick={() => selectDoc(d)} className="flex min-w-0 flex-1 items-start gap-3 text-start" aria-label={`${t("documents.selectDoc")}: ${d.name}`}>
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-ink-700" />
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-900">{d.name}</span><span className="block text-xs text-slate-500">{d.type} · {d.size} · {d.date}</span>{isUploaded(d) && <span className="mt-0.5 block text-xs text-slate-500">{t("documents.uploadedLabel")}</span>}</span>
                    <Badge tone={d.status === "Analysed" ? "green" : "slate"}>{d.status === "Analysed" ? t("documents.analysed") : t("documents.ready")}</Badge>
                  </button>
                  <Button variant="outline" size="sm" className="min-h-11 shrink-0" onClick={() => analyse(d)} disabled={analyzing && activeId === d.id}><Search className="h-3.5 w-3.5" /> {t("documents.analyseButton")}</Button>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <CardHeader title={t("documents.historyTitle")} sub={t("documents.historySub")} />
            <div className="divide-y divide-slate-100">
              {history.map((h) => (
                <button key={h.id + h.time} onClick={() => analyseHistory(h)} className="flex w-full items-center gap-3 px-5 py-3 text-start hover:bg-slate-50">
                  <FileCheck className="h-4 w-4 shrink-0 text-brand" />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-900">{h.name}</p><p className="text-xs text-slate-500">{h.time} · {t("documents.riskyClauses", { n: h.risks, s: h.risks === 1 ? "" : "s" })}</p></div>
                </button>
              ))}
              {history.length === 0 && <p className="px-5 py-6 text-center text-sm text-slate-500">{t("documents.historyEmpty")}</p>}
            </div>
          </Card>
        </div>

        {/* Right: split view */}
        <div className="min-w-0 lg:col-span-2">
          {!activeDoc ? (
            <Card><EmptyState icon={<FileQuestion className="h-6 w-6" />} title={t("documents.emptyTitle")} body={t("documents.emptyBody")} action={<Button className="min-h-11" onClick={() => analyse(docs[0])} disabled={docs.length === 0}>{t("documents.analyseRent")}</Button>} /></Card>
          ) : (
            <div className="space-y-5">
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                  <div className="flex min-w-0 flex-1 items-center gap-3"><FileText className="h-5 w-5 shrink-0 text-ink-700" /><div className="min-w-0"><h2 className="truncate text-[15px] font-semibold text-slate-900">{activeDoc.name}</h2><p className="truncate text-xs text-slate-500">{activeDoc.type} · {activeDoc.size} · {activeDoc.date}</p></div></div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" className="min-h-11" onClick={toggleSaveDoc}><Bookmark className="h-3.5 w-3.5" /> {savedIds.includes(activeDoc.id) ? t("common.saved") : t("common.save")}</Button>
                    <Button variant="outline" size="sm" className="min-h-11" onClick={exportAnalysis} disabled={!analysis}><Download className="h-3.5 w-3.5" /> {t("documents.exportReport")}</Button>
                  </div>
                </div>
              </Card>

              {!analysis && !analyzing && (
                <Card className="p-6 text-center">
                  <FileText className="mx-auto h-8 w-8 text-brand" />
                  <p className="mt-3 text-sm font-semibold text-slate-900">{activeDoc.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{activeDoc.type} · {activeDoc.size} · {activeDoc.date}</p>
                  {isUploaded(activeDoc) && <p className="mx-auto mt-3 max-w-md rounded-md bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">{t("documents.sampleBody")}</p>}
                  <Button className="mt-4 min-h-11" onClick={() => analyse(activeDoc)}><Search className="h-4 w-4" /> {t("documents.analyseButton")}</Button>
                </Card>
              )}

              {analyzing && (
                <Card className="p-8 text-center">
                  <Loader2 className="mx-auto h-8 w-8 animate-spin text-brand" />
                  <p className="mt-4 text-sm font-semibold text-slate-900">{t("documents.analysingTitle")}</p>
                  <p className="mt-1 text-xs text-slate-500">{t("documents.analysingSteps")}</p>
                  <div className="mx-auto mt-5 max-w-sm space-y-2"><div className="skeleton h-3 rounded" /><div className="skeleton h-3 w-4/5 rounded" /><div className="skeleton h-3 w-3/5 rounded" /></div>
                </Card>
              )}

              {analysis && !analyzing && (
                <div className="space-y-5">
                  {isUploaded(activeDoc) && (
                    <div className="rounded-md border border-amber-300 bg-amber-50 p-4">
                      <p className="flex items-start gap-2 text-sm font-semibold text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {t("documents.sampleTitle")}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-amber-900">{t("documents.sampleBody")}</p>
                      <p className="mt-2"><Badge tone="amber">{t("documents.sampleBadge")}</Badge></p>
                    </div>
                  )}
                  <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
                  {/* Preview: sample documents only; uploaded files get no invented preview */}
                  {isUploaded(activeDoc) ? (
                    <Card className="min-w-0">
                      <CardHeader title={t("documents.previewTitle")} sub={t("documents.previewSub")} />
                      <div className="px-5 py-6 text-center">
                        <FileQuestion className="mx-auto h-8 w-8 text-slate-500" />
                        <p className="mt-3 text-sm font-semibold text-slate-900">{t("documents.previewNotAvailable")}</p>
                        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">{t("documents.previewNotAvailableBody")}</p>
                      </div>
                    </Card>
                  ) : (
                  <Card className="min-w-0">
                    <CardHeader title={t("documents.previewTitle")} sub={t("documents.previewSub")} />
                    <div className="max-h-[560px] overflow-y-auto px-5 py-4">
                      <div className="rounded-md border border-line bg-white p-5 font-serif text-sm leading-relaxed text-slate-800 shadow-sm">
                        <p className="break-words text-center text-base font-bold tracking-wide">{activeDoc.name.toUpperCase()}</p>
                        <p className="mt-1 text-center text-xs text-slate-500">This agreement is made on {activeDoc.date}</p>
                        <p className="mt-4 font-sans text-xs font-semibold uppercase tracking-wide text-slate-500">{t("documents.previewBetween")}</p>
                        <p className="mt-1">{analysis.parties.map((p) => `${p.name} (${p.role})`).join("  ·  ")}</p>
                        <div className="mt-4 space-y-3">
                          {analysis.clauses.map((c, i) => (
                            <p key={i}><strong>{c.title}.</strong> {c.text}</p>
                          ))}
                        </div>
                        <p className="mt-5 border-t border-line pt-3 text-xs text-slate-500">{t("documents.previewSigned")}</p>
                      </div>
                    </div>
                  </Card>
                  )}
                  {/* Analysis */}
                  <div className="min-w-0 space-y-5">
                    {locale === "ur" && <p className="rounded-md bg-slate-50 px-4 py-2.5 text-xs leading-relaxed text-slate-600">{t("documents.analysisNote")}</p>}
                    <Card>
                      <CardHeader title={t("documents.overview")} />
                      <p className="px-5 py-4 text-sm leading-relaxed text-slate-700">{analysis.overview}</p>
                    </Card>
                    <Card>
                      <CardHeader title={t("documents.parties")} />
                      <div className="divide-y divide-slate-100">
                        {analysis.parties.map((p) => (
                          <div key={p.name} className="flex justify-between gap-2 px-5 py-2.5 text-sm"><span className="shrink-0 text-slate-500">{p.role}</span><span className="min-w-0 break-words text-end font-medium text-slate-900">{p.name}</span></div>
                        ))}
                      </div>
                    </Card>
                    <Card>
                      <CardHeader title={t("documents.clauses")} sub={t("documents.clausesSub")} />
                      <div className="divide-y divide-slate-100">
                        {analysis.clauses.map((c) => (
                          <div key={c.title} className="px-5 py-3">
                            <div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold text-slate-900">{c.title}</p><Badge tone={c.risk === "risk" ? "red" : c.risk === "watch" ? "amber" : "green"}>{c.risk === "risk" ? t("documents.clauseRisky") : c.risk === "watch" ? t("documents.clauseReview") : t("documents.clauseStandard")}</Badge></div>
                            <p className="mt-1 text-sm leading-relaxed text-slate-600">{c.text}</p>
                          </div>
                        ))}
                      </div>
                    </Card>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Card><CardHeader title={t("documents.dates")} /><div className="divide-y divide-slate-100">{analysis.dates.map((d) => <div key={d.label} className="flex justify-between gap-2 px-5 py-2.5 text-sm"><span className="text-slate-500">{d.label}</span><span className="text-end font-medium text-slate-900">{d.value}</span></div>)}</div></Card>
                      <Card><CardHeader title={t("documents.financial")} /><div className="divide-y divide-slate-100">{analysis.financial.map((d) => <div key={d.label} className="flex justify-between gap-2 px-5 py-2.5 text-sm"><span className="text-slate-500">{d.label}</span><span className="text-end font-medium text-slate-900">{d.value}</span></div>)}</div></Card>
                    </div>
                    <Card className="border-red-200">
                      <CardHeader title={t("documents.risksTitle")} />
                      <ul className="space-y-2 px-5 py-4">{analysis.risks.map((r, i) => <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-700"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />{r}</li>)}</ul>
                    </Card>
                    <Card>
                      <CardHeader title={t("documents.missingTitle")} />
                      <ul className="space-y-2 px-5 py-4">{analysis.missing.map((m, i) => <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-700"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />{m}</li>)}</ul>
                    </Card>
                    <Card>
                      <CardHeader title={t("documents.questionsTitle")} sub={t("documents.questionsSub")} />
                      <div className="flex flex-wrap gap-2 px-5 py-4">
                        {analysis.questions.map((q) => (
                          <a key={q} href={`/app/ask?q=${encodeURIComponent(q)}`} className="rounded-full border border-line bg-white px-3 py-1.5 text-xs text-slate-700 hover:border-brand hover:text-brand">{q}</a>
                        ))}
                      </div>
                    </Card>
                    <p className="rounded-md bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900"><strong>{t("documents.disclaimerTitle")}</strong> {t("documents.disclaimerBody")}</p>
                  </div>
                </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

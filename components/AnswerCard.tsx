"use client";
import { useState } from "react";
import { Card, Badge } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { copyText } from "@/lib/utils";
import { load, save, KEYS, fmtDate } from "@/lib/store";
import { SUGGESTED_QUESTIONS } from "@/lib/data";
import { BookOpen, CheckCircle2, Copy, Bookmark, RefreshCw, ThumbsUp, ThumbsDown, AlertTriangle, ArrowRight, Languages } from "lucide-react";
import type { MockAnswer } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

export default function AnswerCard({ answer, onRegenerate }: { answer: MockAnswer; onRegenerate?: () => void }) {
  const toast = useToast();
  const { t, locale, setLocale } = useLanguage();
  const urdu = locale === "ur";
  // Generic (off-corpus) answers are unchecked: no Verified badge, no citations.
  const isGeneric = answer.id.startsWith("generic-");
  const [saved, setSaved] = useState(() =>
    isGeneric
      ? load<{ id: string; type: string; title: string; createdAt: string; content: string }[]>(KEYS.drafts, []).some((d) => d.id === answer.id)
      : load<string[]>(KEYS.savedAnswers, []).includes(answer.id)
  );
  const [feedback, setFeedback] = useState<boolean | null>(null);

  const saveAnswer = () => {
    if (isGeneric) {
      // Saved only resolves MOCK_ANSWERS ids, so a generic answer is stored as a
      // full note in the drafts store, which Saved already renders. A proper
      // generic-answers section in Saved still needs a one-line change there.
      type DraftNote = { id: string; type: string; title: string; createdAt: string; content: string };
      const drafts = load<DraftNote[]>(KEYS.drafts, []);
      if (saved) {
        save(KEYS.drafts, drafts.filter((d) => d.id !== answer.id));
        setSaved(false);
        toast(t("answer.removedTitle"), t("answer.removedBody"), "info");
      } else {
        const content = `${answer.question}\n\n${t("ask.genericBadge")}\n\n${answer.direct}\n\n${answer.explanation.join("\n\n")}\n\n${answer.considerations.join("\n")}\n\n${answer.nextSteps.map((s, i) => `${i + 1}. ${s}`).join("\n")}`;
        save(KEYS.drafts, [...drafts, { id: answer.id, type: "Saved answer (general information)", title: answer.question, createdAt: fmtDate(new Date()), content }]);
        setSaved(true);
        toast(t("answer.savedTitle"), t("ask.genericSavedBody"));
      }
      return;
    }
    const list = load<string[]>(KEYS.savedAnswers, []);
    if (saved) { save(KEYS.savedAnswers, list.filter((x) => x !== answer.id)); setSaved(false); toast(t("answer.removedTitle"), t("answer.removedBody"), "info"); }
    else { save(KEYS.savedAnswers, [...list, answer.id]); setSaved(true); toast(t("answer.savedTitle"), t("answer.savedBody")); }
  };
  const copyAll = () => {
    const text = `${answer.question}\n\nDIRECT ANSWER\n${answer.direct}\n\nEXPLANATION\n${answer.explanation.join("\n")}\n\nLEGAL PROVISIONS\n${answer.provisions.map((p) => `${p.act} — ${p.section}: ${p.title}. ${p.text}`).join("\n")}\n\nSOURCES\n${answer.sources.map((s) => s.title).join("; ")}\n\nNEXT STEPS\n${answer.nextSteps.map((s, i) => `${i + 1}. ${s}`).join("\n")}`;
    copyText(text).then(() => toast(t("answer.copiedTitle"), t("answer.copiedBody")));
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-slate-50 px-5 py-3">
        <div className="flex items-center gap-2">
          {isGeneric ? (
            <Badge tone="amber"><AlertTriangle className="h-3 w-3" /> {t("ask.genericBadge")}</Badge>
          ) : (
            <>
              <Badge tone="green"><CheckCircle2 className="h-3 w-3" /> {t("answer.verified")}</Badge>
              {answer.sources.length > 0 && <Badge tone="navy">{t("answer.sourcesCited", { count: answer.sources.length })}</Badge>}
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <button onClick={() => setLocale(urdu ? "en" : "ur")} className={cn("inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium sm:min-h-[36px]", urdu ? "bg-ink-900 text-white" : "text-slate-600 hover:bg-slate-100")} aria-pressed={urdu}><Languages className="h-3.5 w-3.5" /> اردو</button>
          <button onClick={copyAll} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 sm:min-h-[36px]"><Copy className="h-3.5 w-3.5" /> {t("common.copy")}</button>
          <button onClick={saveAnswer} className={cn("inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium sm:min-h-[36px]", saved ? "bg-brand-light text-brand" : "text-slate-600 hover:bg-slate-100")} aria-pressed={saved}><Bookmark className="h-3.5 w-3.5" /> {saved ? t("common.saved") : t("common.save")}</button>
          {onRegenerate && <button onClick={onRegenerate} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 sm:min-h-[36px]"><RefreshCw className="h-3.5 w-3.5" /> {t("answer.regenerate")}</button>}
        </div>
      </div>

      <div className="space-y-6 px-5 py-5">
        {isGeneric && (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-amber-900"><AlertTriangle className="h-4 w-4" /> {t("ask.genericNoticeTitle")}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-900/90">{t("ask.genericNoticeBody")}</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-amber-800">{t("ask.genericCoveredHeading")}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <a key={q} href={`/app/ask?q=${encodeURIComponent(q)}`} className="min-h-[40px] rounded-full border border-amber-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-brand hover:text-brand">{t(`ask.suggested${i}`)}</a>
              ))}
            </div>
          </div>
        )}
        {urdu ? (
          <div dir="rtl" lang="ur">
            <h3 className="text-lg font-semibold text-slate-900">{t("answer.urduTitle")}</h3>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-brand">{t("answer.directAnswer")}</p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-slate-800">{answer.urduDirect || answer.direct}</p>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-brand">{t("answer.detailedExplanation")}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{answer.urduExplanation || answer.explanation.join(" ")}</p>
            {answer.provisions.length > 0 && (
              <>
                <p className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-brand">{t("answer.provisions")}</p>
                <ul className="mt-2 space-y-2">
                  {answer.provisions.map((p) => (
                    <li key={p.section + p.act} dir="ltr" className="rounded-md border border-line p-3 text-start text-sm leading-relaxed text-slate-700"><span className="font-medium text-slate-900">{p.act} — {p.section}: {p.title}.</span> {p.text}</li>
                  ))}
                </ul>
              </>
            )}
            {answer.sources.length > 0 && (
              <>
                <p className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-brand">{t("answer.sourcesCitations")}</p>
                <ul className="mt-2 space-y-2">
                  {answer.sources.map((s) => (
                    <li key={s.id} dir="ltr" className="flex items-center gap-3 rounded-md border border-line px-3 py-2.5 text-start"><BookOpen className="h-4 w-4 shrink-0 text-ink-700" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-900">{s.title}</span><span className="block text-xs text-slate-500">{s.type}</span></span><span className="shrink-0 text-xs font-medium text-slate-500">{t("answer.relevance", { n: s.relevance })}</span></li>
                  ))}
                </ul>
              </>
            )}
            {answer.considerations.length > 0 && (
              <>
                <p className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-amber-700">{t("answer.considerations")}</p>
                <ul className="mt-2 space-y-1.5">
                  {answer.considerations.map((c, i) => <li key={i} dir="ltr" className="flex gap-2 text-start text-sm leading-relaxed text-slate-700"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />{c}</li>)}
                </ul>
              </>
            )}
            {answer.nextSteps.length > 0 && (
              <>
                <p className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-brand">{t("answer.nextSteps")}</p>
                <ol className="mt-2 space-y-1.5">
                  {answer.nextSteps.map((s, i) => <li key={i} dir="ltr" className="flex gap-2 text-start text-sm leading-relaxed text-slate-700"><ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand rtl:rotate-180" />{s}</li>)}
                </ol>
              </>
            )}
            <p className="mt-4 text-xs text-slate-500">{t("ask.urduDetailNote")}</p>
            <p className="mt-2 text-xs text-slate-500">{t("answer.urduNote")}</p>
          </div>
        ) : (
          <>
            <section>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">{t("answer.directAnswer")}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-slate-800">{answer.direct}</p>
            </section>
            <section>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">{t("answer.detailedExplanation")}</p>
              <div className="mt-1.5 space-y-2.5">{answer.explanation.map((p, i) => <p key={i} className="text-sm leading-relaxed text-slate-700">{p}</p>)}</div>
            </section>
            {answer.provisions.length > 0 && (
            <section>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-brand">{t("answer.provisions")}</p>
              <div className="overflow-x-auto rounded-md border border-line">
                <table className="w-full min-w-[520px] text-start text-sm">
                  <thead><tr className="bg-slate-50 text-xs text-slate-500"><th className="px-3 py-2.5 font-medium">{t("answer.law")}</th><th className="px-3 py-2.5 font-medium">{t("answer.section")}</th><th className="px-3 py-2.5 font-medium">{t("answer.provision")}</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {answer.provisions.map((p) => (
                      <tr key={p.section + p.act}>
                        <td className="px-3 py-2.5 font-medium text-slate-900">{p.act}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{p.section}</td>
                        <td className="px-3 py-2.5 text-slate-600"><span className="font-medium text-slate-800">{p.title} — </span>{p.text}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            )}
            {answer.sources.length > 0 && (
            <section>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-brand">{t("answer.sourcesCitations")}</p>
              <div className="space-y-2">
                {answer.sources.map((s) => (
                  <div key={s.id} className="flex items-center gap-3 rounded-md border border-line px-3 py-2.5">
                    <BookOpen className="h-4 w-4 shrink-0 text-ink-700" />
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-900">{s.title}</p><p className="text-xs text-slate-500">{s.type}</p></div>
                    <span className="shrink-0 text-xs font-medium text-slate-500">{t("answer.relevance", { n: s.relevance })}</span>
                  </div>
                ))}
              </div>
            </section>
            )}
            <div className="grid gap-5 md:grid-cols-2">
              <section>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-amber-700">{t("answer.considerations")}</p>
                <ul className="space-y-1.5">{answer.considerations.map((c, i) => <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-700"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />{c}</li>)}</ul>
              </section>
              <section>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-brand">{t("answer.nextSteps")}</p>
                <ol className="space-y-1.5">{answer.nextSteps.map((s, i) => <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-700"><ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand rtl:rotate-180" />{s}</li>)}</ol>
              </section>
            </div>
          </>
        )}
        <div className="rounded-md bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
          <strong>{t("answer.disclaimerTitle")}</strong> {t("answer.disclaimerBody")}
        </div>
        <div className="flex items-center justify-between border-t border-line pt-4">
          <p className="text-xs text-slate-500">{t("answer.helpful")}</p>
          <div className="flex gap-1">
            <button onClick={() => { setFeedback(true); toast(t("answer.feedbackTitle"), t("answer.feedbackPositive")); }} aria-label={t("answer.helpfulAria")} className={cn("flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md", feedback === true ? "bg-brand-light text-brand" : "text-slate-500 hover:bg-slate-100")}><ThumbsUp className="h-4 w-4" /></button>
            <button onClick={() => { setFeedback(false); toast(t("answer.feedbackTitle"), t("answer.feedbackNegative"), "info"); }} aria-label={t("answer.notHelpfulAria")} className={cn("flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md", feedback === false ? "bg-red-50 text-red-600" : "text-slate-500 hover:bg-slate-100")}><ThumbsDown className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
    </Card>
  );
}

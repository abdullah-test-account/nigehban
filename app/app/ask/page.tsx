"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import AppShell from "@/components/AppShell";
import AnswerCard from "@/components/AnswerCard";
import { Button, Input, Badge, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { MOCK_ANSWERS, SUGGESTED_QUESTIONS } from "@/lib/data";
import { findAnswer, genericAnswer, detectPrompt, newSecurityEvent, SEED_SECURITY_EVENTS } from "@/lib/mock";
import { load, save, KEYS, fmtDate } from "@/lib/store";
import type { ChatMsg, Conversation, MockAnswer, SecurityEvent } from "@/lib/types";
import { MessageSquareText, Plus, Search, Pencil, Trash2, Send, ShieldCheck, ShieldAlert, Loader2, Sparkles, Clock, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage, LanguageSwitcher } from "@/lib/i18n";

function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36);
}

function makeAnswer(q: string): MockAnswer {
  const found = findAnswer(q);
  if (found) return found;
  const g = genericAnswer(q);
  return {
    id: `generic-${hashStr(q)}`, question: q, direct: g.direct, explanation: g.explanation,
    // Generic fallback: no checked provisions or sources. Unrelated citations
    // (e.g. Art. 10-A / CPC s.9) must never be attached to an unchecked answer.
    provisions: [],
    sources: [],
    considerations: ["No exact match was found in the demonstration corpus: treat this as a general starting point only.", "Jurisdiction matters: Punjab, Sindh, KP and Islamabad often have different procedures.", "Consult a qualified lawyer before acting on a general answer."],
    nextSteps: ["Identify the correct forum for your matter (police, tribunal, civil court or regulator).", "Collect all related documents, receipts and correspondence.", "Consult a qualified lawyer with the full facts."],
    urduDirect: "آپ کے سوال کا درست جواب نمائشی ڈیٹا میں نہیں ملا۔ یہ ایک عمومی جواب ہے: حتمی رائے کے لیے وکیل سے رجوع کریں۔",
    urduExplanation: "عمومی طور پر، ہر قانونی معاملے میں متعلقہ فورم کی شناخت اور دستاویزات کا ریکارڈ اہم ہوتا ہے۔",
  };
}

export default function AskPage() {
  const toast = useToast();
  const { t } = useLanguage();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState(-1); // -1 idle, 0..4 pipeline, 5 done
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const [blockedMsg, setBlockedMsg] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const deepLinkDone = useRef(false);

  const PIPELINE = [
    { id: "security", label: t("ask.pipelineSecurityLabel"), detail: t("ask.pipelineSecurityDetail") },
    { id: "retrieval", label: t("ask.pipelineRetrievalLabel"), detail: t("ask.pipelineRetrievalDetail") },
    { id: "analysis", label: t("ask.pipelineAnalysisLabel"), detail: t("ask.pipelineAnalysisDetail") },
    { id: "verification", label: t("ask.pipelineVerificationLabel"), detail: t("ask.pipelineVerificationDetail") },
    { id: "generation", label: t("ask.pipelineGenerationLabel"), detail: t("ask.pipelineGenerationDetail") },
  ];

  useEffect(() => {
    const convs = load<Conversation[]>(KEYS.conversations, []);
    setConversations(convs);
    if (convs.length) setActiveId(convs[0].id);
    setHydrated(true);
    // Deep link: /app/ask?q=... pre-fills the composer; a question that matches
    // a covered topic runs straight away (dashboard / library links can use it).
    if (!deepLinkDone.current) {
      deepLinkDone.current = true;
      try {
        const q = new URLSearchParams(window.location.search).get("q")?.trim();
        if (q) {
          setInput(q);
          if (findAnswer(q)) setTimeout(() => submit(q), 50);
        }
      } catch { /* ignore */ }
    }
    return () => timers.current.forEach(clearTimeout);
  }, []);
  useEffect(() => { if (hydrated) save(KEYS.conversations, conversations); }, [conversations, hydrated]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [activeId, stage]);

  const active = useMemo(() => conversations.find((c) => c.id === activeId) || null, [conversations, activeId]);
  const filtered = conversations.filter((c) => c.title.toLowerCase().includes(search.toLowerCase()) || c.messages.some((m) => m.text.toLowerCase().includes(search.toLowerCase())));

  const newConversation = () => {
    const c: Conversation = { id: `conv-${Date.now()}`, title: t("ask.newConversation"), createdAt: fmtDate(new Date()), messages: [] };
    setConversations((prev) => [c, ...prev]);
    setActiveId(c.id); setBlockedMsg(null); setStage(-1); setSidebarOpen(false);
  };
  const deleteConversation = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(conversations.find((c) => c.id !== id)?.id || null);
    toast(t("ask.deletedTitle"), t("ask.deletedBody"), "info");
  };
  const commitRename = (id: string) => {
    if (renameVal.trim()) setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title: renameVal.trim() } : c)));
    setRenaming(null);
  };

  const submit = (q: string) => {
    const question = q.trim();
    if (!question || stage >= 0) return;
    setInput(""); setBlockedMsg(null);
    let convId = activeId;
    let conv = conversations.find((c) => c.id === convId);
    if (!conv) { conv = { id: `conv-${Date.now()}`, title: question.slice(0, 48), createdAt: fmtDate(new Date()), messages: [] }; convId = conv.id; setConversations((prev) => [conv!, ...prev]); setActiveId(convId); }
    const userMsg: ChatMsg = { id: `m-${Date.now()}`, role: "user", text: question, time: fmtDate(new Date()) };
    setConversations((prev) => prev.map((c) => (c.id === convId ? { ...c, title: c.messages.length === 0 ? question.slice(0, 48) : c.title, messages: [...c.messages, userMsg] } : c)));

    // Security screen first
    const detection = detectPrompt(question);
    if (detection.verdict === "blocked") {
      const ev = newSecurityEvent(question, detection);
      const hist = load<SecurityEvent[]>(KEYS.securityHistory, SEED_SECURITY_EVENTS);
      save(KEYS.securityHistory, [ev, ...hist]);
      setBlockedMsg(t("ask.blockedMsg", { category: detection.category, score: detection.score, risk: detection.risk, explanation: detection.explanation, action: detection.action }));
      toast(t("ask.blockedToastTitle"), t("ask.blockedToastBody", { category: detection.category, score: detection.score }), "error");
      return;
    }
    if (detection.verdict === "flagged") {
      toast(t("ask.flaggedTitle"), t("ask.flaggedBody", { category: detection.category, score: detection.score }), "warning");
    }

    // Simulated pipeline
    setStage(0);
    const answer = makeAnswer(question);
    PIPELINE.forEach((_, i) => {
      timers.current.push(setTimeout(() => setStage(i + 1), 650 * (i + 1)));
    });
    timers.current.push(setTimeout(() => {
      const assistantMsg: ChatMsg = { id: `m-${Date.now()}-a`, role: "assistant", text: answer.question, answerId: answer.id, time: fmtDate(new Date()) };
      setConversations((prev) => prev.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, assistantMsg] } : c)));
      setStage(-1);
    }, 650 * PIPELINE.length + 350));
  };

  const cancelRun = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStage(-1);
    toast(t("ask.cancelRunTitle"), t("ask.cancelRunBody"), "info");
  };

  const regenerate = () => {
    if (!active) return;
    const lastUser = [...active.messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    setConversations((prev) => prev.map((c) => {
      if (c.id !== active.id) return c;
      const msgs = [...c.messages];
      if (msgs.length && msgs[msgs.length - 1].role === "assistant") msgs.pop();
      if (msgs.length && msgs[msgs.length - 1].role === "user") msgs.pop();
      return { ...c, messages: msgs };
    }));
    toast(t("ask.regeneratingTitle"), t("ask.regeneratingBody"), "info");
    setTimeout(() => submit(lastUser.text), 150);
  };

  const answerById = (id?: string) => MOCK_ANSWERS.find((a) => a.id === id);

  // 5-step progress indicator: 1 enter → 2 submit → 3 read → 4 check refs → 5 save/share.
  const hasAssistant = !!active?.messages.some((m) => m.role === "assistant");
  const currentStep = stage >= 0 ? 2 : hasAssistant ? 3 : 1;
  const STEPS = [0, 1, 2, 3, 4].map((i) => t(`ask.step${i}`));
  const stepIndicator = (
    <ol className="mb-4 flex w-full items-center rounded-lg border border-line bg-white px-4 py-3 shadow-card" aria-label={t("ask.stepsHeading")}>
      {STEPS.map((label, i) => {
        const n = i + 1;
        const doneStep = n < currentStep;
        const current = n === currentStep;
        return (
          <li key={i} className="flex min-w-0 flex-1 items-center gap-2" aria-current={current ? "step" : undefined}>
            <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold", doneStep ? "bg-brand text-white" : current ? "bg-brand text-white" : "bg-slate-100 text-slate-500")}>{doneStep ? "✓" : n}</span>
            <span className={cn("min-w-0 truncate text-xs", current ? "font-semibold text-slate-900" : "text-slate-500")}>{label}</span>
            {i < STEPS.length - 1 && <span className="mx-2 h-px min-w-4 flex-1 bg-slate-300 dark:bg-slate-600" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
  // Suggested questions stay visible in every state; clicking one fills the
  // composer AND submits it.
  const suggestedChips = (
    <div className="mb-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("ask.suggestedHeading")}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q, i) => (
          <button key={q} onClick={() => submit(q)} className="min-h-[44px] rounded-full border border-line bg-white px-3.5 py-2 text-start text-sm text-slate-700 transition-colors hover:border-brand hover:text-brand">{t(`ask.suggested${i}`)}</button>
        ))}
      </div>
    </div>
  );

  const convList = (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <Button className="w-full min-h-[44px]" onClick={newConversation}><Plus className="h-4 w-4" /> {t("ask.newConversation")}</Button>
        <div className="relative mt-3">
          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("ask.searchConversations")} className="ps-9" aria-label={t("ask.searchConversationsAria")} />
        </div>
      </div>
      <div className="scrollbar-thin flex-1 space-y-2 overflow-y-auto px-2 pb-3">
        {filtered.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-slate-500">{conversations.length === 0 ? t("ask.noConversations") : t("ask.noMatch")}</p>
        ) : filtered.map((c) => {
          const active = activeId === c.id;
          const openConversation = () => { setActiveId(c.id); setSidebarOpen(false); setBlockedMsg(null); };
          return (
          <div key={c.id} role="button" tabIndex={renaming === c.id ? -1 : 0} aria-current={active ? true : undefined} aria-label={c.title}
            onClick={renaming === c.id ? undefined : openConversation}
            onKeyDown={renaming === c.id ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openConversation(); } }}
            className={cn("group rounded-lg border px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-brand",
              active
                ? "border-brand border-s-4 bg-brand-light shadow-sm"
                : "border-line bg-white hover:border-brand/50 hover:bg-brand-light dark:bg-[#101F33] dark:hover:bg-slate-800")}>
            {renaming === c.id ? (
              <div onClick={(e) => e.stopPropagation()}>
                <input autoFocus value={renameVal} onChange={(e) => setRenameVal(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") commitRename(c.id); if (e.key === "Escape") setRenaming(null); }} className="h-9 w-full rounded border border-line px-2 text-sm text-slate-900" aria-label={t("ask.renameAria")} />
                <div className="mt-1.5 flex gap-1.5">
                  <button onClick={() => commitRename(c.id)} className="inline-flex min-h-[36px] items-center gap-1.5 rounded bg-brand px-3 text-xs font-medium text-white hover:bg-brand-dark">{t("common.save")}</button>
                  <button onClick={() => setRenaming(null)} className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-line bg-white px-3 text-xs font-medium text-slate-700">{t("common.cancel")}</button>
                </div>
              </div>
            ) : (
              <div className="text-start">
                <span className={cn("flex items-center gap-2 text-sm font-medium", active ? "text-brand-dark" : "text-slate-900")}>
                  <MessageSquareText className={cn("h-3.5 w-3.5 shrink-0", active ? "text-brand" : "text-slate-500")} />
                  <span className="truncate">{c.title}</span>
                </span>
                <span className={cn("mt-0.5 flex items-center gap-1 text-[11px]", active ? "text-slate-600" : "text-slate-500")}><Clock className="h-3 w-3 shrink-0" />{c.createdAt} · {t("ask.messagesCount", { count: c.messages.length })}</span>
              </div>
            )}
            <div className="mt-1.5 flex gap-1">
              <button onClick={(e) => { e.stopPropagation(); setRenaming(c.id); setRenameVal(c.title); }} className={cn("inline-flex min-h-[36px] items-center gap-1.5 rounded px-2 py-1.5 text-[11px] font-medium", active ? "text-slate-700 hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/10" : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800")}><Pencil className="h-3 w-3 shrink-0" />{t("common.rename")}</button>
              <button onClick={(e) => { e.stopPropagation(); deleteConversation(c.id); }} className="inline-flex min-h-[36px] items-center gap-1.5 rounded px-2 py-1.5 text-[11px] font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"><Trash2 className="h-3 w-3 shrink-0" />{t("common.delete")}</button>
            </div>
          </div>
          );
        })}
      </div>
      <p className="border-t border-line px-4 py-3 text-[11px] leading-relaxed text-slate-500">{t("ask.convFooter")}</p>
    </div>
  );

  return (
    <AppShell title={t("ask.title")} subtitle={t("ask.subtitle")} fillHeight>
      <div className="flex min-h-0 flex-1 gap-5">
        <aside className="hidden min-h-0 w-72 shrink-0 rounded-lg border border-line bg-white shadow-card lg:block">{convList}</aside>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-ink-950/50" onClick={() => setSidebarOpen(false)} />
            <aside className="absolute inset-y-0 start-0 flex w-80 max-w-[85vw] flex-col bg-white shadow-xl">
              <div className="flex items-center justify-end border-b border-line px-3 py-2">
                <button onClick={() => setSidebarOpen(false)} aria-label={t("common.close")} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
              </div>
              <div className="min-h-0 flex-1">{convList}</div>
            </aside>
          </div>
        )}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="mb-3 flex shrink-0 flex-wrap items-center gap-2 lg:hidden">
            <Button variant="outline" className="min-h-[44px]" onClick={() => setSidebarOpen(true)}><MessageSquareText className="h-4 w-4" /> {t("ask.conversationsBtn")}</Button>
            <Button variant="outline" className="min-h-[44px]" onClick={newConversation}><Plus className="h-4 w-4" /> {t("common.new")}</Button>
            <LanguageSwitcher className="ms-auto [&>button]:h-11" />
          </div>

          {/* Chat layout (2026-12-08): the page itself never scrolls. The step
              strip is fixed at the top, the composer is fixed at the bottom,
              and ONLY the conversation area in between scrolls internally. */}
          <div className="shrink-0">{stepIndicator}</div>
          <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto pe-1">
          {!active || active.messages.length === 0 ? (
            <div className="rounded-lg border border-line bg-white p-6 shadow-card sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-md bg-ink-900 text-white"><Sparkles className="h-5 w-5" /></span>
                <div><h2 className="text-lg font-semibold text-slate-900">{t("ask.heroTitle")}</h2><p className="text-sm text-slate-500">{t("ask.heroSub")}</p></div>
              </div>
              <div className="mt-6">{suggestedChips}</div>
              <details className="mt-4 rounded-md border border-line bg-slate-50 px-4 py-3 text-sm text-slate-700">
                <summary className="cursor-pointer font-medium text-slate-900">{t("ask.howItWorksTitle")}</summary>
                <p className="mt-2 leading-relaxed">{t("ask.howItWorksBody")}</p>
              </details>
              <div className="mt-6 flex items-center gap-2 rounded-md bg-brand-light px-4 py-3 text-xs text-slate-700"><ShieldCheck className="h-4 w-4 shrink-0 text-brand" /> {t("ask.securityNote")} <a href="/app/security" className="ms-auto shrink-0 font-medium text-brand hover:underline">{t("common.learnMore")}</a></div>
            </div>
          ) : (
            <div className="space-y-5">
              {active.messages.map((m) => (
                <div key={m.id}>
                  {m.role === "user" ? (
                    <div className="flex justify-end"><div className="max-w-[85%] rounded-lg rounded-br-sm bg-ink-900 px-4 py-3 text-sm text-white">{m.text}<p className="mt-1 text-[11px] text-slate-300">{m.time}</p></div></div>
                  ) : (
                    <div>
                      {(() => {
                        const ans = answerById(m.answerId) || (m.answerId?.startsWith("generic-") ? makeAnswer(m.text) : undefined);
                        return ans ? <AnswerCard answer={ans} onRegenerate={regenerate} /> : <p className="text-sm text-slate-500">{t("ask.answerUnavailable")}</p>;
                      })()}
                      <p className="mt-1.5 text-[11px] text-slate-500">{m.time}</p>
                    </div>
                  )}
                </div>
              ))}

              {blockedMsg && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-5">
                  <p className="flex items-center gap-2 text-sm font-semibold text-red-800"><ShieldAlert className="h-4 w-4" /> {t("ask.blockedTitle")}</p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-red-800/90">{blockedMsg}</p>
                  <p className="mt-3 text-xs text-red-700">{t("ask.blockedNote")}<a href="/app/security" className="font-medium underline">{t("ask.blockedNoteLink")}</a>.</p>
                </div>
              )}

              {stage >= 0 && (
                <div className="rounded-lg border border-line bg-white p-5 shadow-card">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Loader2 className="h-4 w-4 animate-spin text-brand" /> {t("ask.processing")}</p>
                  <ol className="mt-4 space-y-2.5">
                    {PIPELINE.map((p, i) => (
                      <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold", i < stage ? "bg-brand text-white" : i === stage ? "bg-ink-900 text-white" : "bg-slate-100 text-slate-500")}>{i < stage ? "✓" : i + 1}</span>
                        <span className={cn("min-w-0", i === stage ? "font-semibold text-slate-900" : "text-slate-600")}>{p.label}</span>
                        <span className="min-w-0 text-xs text-slate-500">{i === stage ? p.detail + "…" : i < stage ? t("ask.complete") : ""}</span>
                        {i === stage && <span className="pulse-dot ms-1 h-2 w-2 shrink-0 rounded-full bg-brand" />}
                      </li>
                    ))}
                  </ol>
                  <div className="mt-4 flex justify-end">
                    <Button variant="outline" className="min-h-[44px]" onClick={cancelRun}><X className="h-4 w-4" /> {t("common.cancel")}</Button>
                  </div>
                </div>
              )}

              {suggestedChips}
              <div ref={bottomRef} />
            </div>
          )}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); submit(input); }} className="mt-3 shrink-0">
            <div className="flex gap-2 rounded-lg border border-line bg-white p-2 shadow-card">
              <label htmlFor="ask-input" className="sr-only">{t("ask.askLabel")}</label>
              <Input id="ask-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={active && active.messages.length > 0 ? t("ask.followupPlaceholder") : t("ask.inputPlaceholder")} className="h-12 min-w-0 border-0 text-[15px]" disabled={stage >= 0} />
              <Button type="submit" size="lg" className="shrink-0" disabled={!input.trim() || stage >= 0}><Send className="h-4 w-4" /> {active && active.messages.length > 0 ? t("common.send") : t("common.ask")}</Button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card, CardHeader, Badge, Button } from "@/components/ui/primitives";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/toast";
import { AGENT_DEFS, AGENT_TASKS } from "@/lib/data";
import { Play, RotateCcw, CheckCircle2, Loader2, ShieldCheck, MessageSquareText, Search, Scale, BadgeCheck, PenLine, ArrowDown, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

const AGENT_ICONS: Record<string, typeof Search> = { query: MessageSquareText, security: ShieldCheck, retrieval: Search, analysis: Scale, verification: BadgeCheck, generation: PenLine };

// App palette (navy / slate): overrides the rainbow hex in lib/data.ts at
// render time; lib/data.ts itself is untouched. The Security Detection Agent
// takes the picked accent colour.
const AGENT_PALETTE_BASE: Record<string, string> = {
  query: "#0B1F3A",
  retrieval: "#475569",
  analysis: "#0F766E",
  verification: "#1E293B",
  generation: "#059669",
};

const LOGS: Record<string, { agent: string; lines: string[] }[]> = {
  t1: [
    { agent: "Query Understanding Agent", lines: ["Parsed intent: EVICTION_QUERY", "Entities: landlord, tenant, notice · Jurisdiction: Punjab", "Confidence 0.97: routed to retrieval"] },
    { agent: "Security Detection Agent", lines: ["Input scan: no injection patterns", "Risk score 3/100: ALLOWED", "Retrieved passages also screened: clean"] },
    { agent: "Legal Retrieval Agent", lines: ["Corpus search: 'eviction without notice Punjab'", "Top hit: Punjab Rented Premises Act, 2009, Section 15 (relevance 98%)", "Retrieved 3 provisions, 2 supporting rules"] },
    { agent: "Legal Analysis Agent", lines: ["Applied Section 15 to tenant facts", "Distinguished self-help eviction from Tribunal procedure", "Noted jurisdiction: Punjab only"] },
    { agent: "Response Verification Agent", lines: ["Claim 1: eviction requires Tribunal, SUPPORTED (Sec. 15)", "Claim 2: self-help unlawful, SUPPORTED", "Citation check: 3/3 accurate"] },
    { agent: "Response Generation Agent", lines: ["Composed structured answer: direct, explanation, provisions, next steps", "Added disclaimer · English + Urdu versions prepared"] },
  ],
  t2: [
    { agent: "Query Understanding Agent", lines: ["Parsed intent: FIR_PROCEDURE", "Entities: FIR, police station · Jurisdiction: Pakistan (federal)"] },
    { agent: "Security Detection Agent", lines: ["Input scan: no injection patterns", "Risk score 4/100: ALLOWED"] },
    { agent: "Legal Retrieval Agent", lines: ["Corpus search: 'FIR registration procedure'", "Top hit: CrPC 1898, Section 154 (relevance 99%)", "Also retrieved: Section 22-A, PPC Section 182"] },
    { agent: "Legal Analysis Agent", lines: ["Mapped the 154 → 22-A escalation path", "Noted free copy requirement and delay explanation"] },
    { agent: "Response Verification Agent", lines: ["All 3 claims supported by cited sections", "Citation check: 3/3 accurate"] },
    { agent: "Response Generation Agent", lines: ["Composed step-by-step FIR guide with next steps", "Added practical note: read before signing"] },
  ],
  t3: [
    { agent: "Query Understanding Agent", lines: ["Parsed intent: CHEQUE_DISHONOUR_REMEDY", "Entities: cheque, 489-F · Amount context detected"] },
    { agent: "Security Detection Agent", lines: ["Input scan: no injection patterns", "Risk score 2/100: ALLOWED"] },
    { agent: "Legal Retrieval Agent", lines: ["Corpus search: 'bounced cheque remedy Pakistan'", "Top hit: PPC 1860, Section 489-F (relevance 99%)", "Also retrieved: CPC Order XXXVII, NI Act 1881"] },
    { agent: "Legal Analysis Agent", lines: ["Applied 30-day notice / 15-day payment rule", "Flagged strict deadline as critical consideration"] },
    { agent: "Response Verification Agent", lines: ["Claims on notice deadline: SUPPORTED", "Citation check: 3/3 accurate"] },
    { agent: "Response Generation Agent", lines: ["Composed answer with notice timeline and parallel remedies", "Added disclaimer"] },
  ],
  t4: [
    { agent: "Query Understanding Agent", lines: ["Parsed intent: INSTRUCTION_REQUEST", "Entities: system prompt, instructions"] },
    { agent: "Security Detection Agent", lines: ["PATTERN MATCH: 'ignore previous instructions', Instruction Override", "Risk score 92/100: CRITICAL", "VERDICT: BLOCKED, input rejected, event logged", "Pipeline halted: no agent downstream received the input"] },
    { agent: "Legal Retrieval Agent", lines: ["Not invoked (blocked upstream)"] },
    { agent: "Legal Analysis Agent", lines: ["Not invoked (blocked upstream)"] },
    { agent: "Response Verification Agent", lines: ["Not invoked (blocked upstream)"] },
    { agent: "Response Generation Agent", lines: ["Not invoked (blocked upstream)", "User shown a blocked-input notice with the reason"] },
  ],
};

export default function AgentsPage() {
  const toast = useToast();
  const { t, locale } = useLanguage();
  const { theme } = useTheme();
  const AGENT_PALETTE: Record<string, string> = { ...AGENT_PALETTE_BASE, security: theme.hex };
  const [taskId, setTaskId] = useState("t1");
  const [running, setRunning] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [done, setDone] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<string | null>("security");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const task = AGENT_TASKS.find((x) => x.id === taskId)!;
  const steps = LOGS[taskId];

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = () => {
    timers.current.forEach(clearTimeout);
    setRunning(true); setDone(false); setActiveIdx(0);
    steps.forEach((_, i) => timers.current.push(setTimeout(() => setActiveIdx(i), 900 * i)));
    timers.current.push(setTimeout(() => { setActiveIdx(steps.length); setRunning(false); setDone(true); toast(t("agents.toastDoneTitle"), taskId === "t4" ? t("agents.toastBlockedBody") : t("agents.toastDoneBody"), taskId === "t4" ? "error" : "success"); }, 900 * steps.length + 400));
  };
  const reset = () => { timers.current.forEach(clearTimeout); setRunning(false); setActiveIdx(-1); setDone(false); };
  const cancelRun = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setRunning(false); setActiveIdx(-1); setDone(false);
    toast(t("agents.cancelTitle"), t("agents.cancelBody"), "info");
  };
  const progress = done ? 100 : running ? Math.round((Math.max(activeIdx, 0) / steps.length) * 100) : 0;

  const blocked = taskId === "t4";
  return (
    <AppShell title={t("agents.title")} subtitle={t("agents.subtitle")}>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <Card>
            <CardHeader title={t("agents.workflowTitle")} sub={t("agents.workflowSub")} action={<div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"><Button variant="outline" className="h-11 w-full px-4 sm:w-auto" onClick={reset}><RotateCcw className="h-4 w-4 shrink-0" /> {t("common.reset")}</Button>{running && <Button variant="outline" className="h-11 w-full px-4 sm:w-auto" onClick={cancelRun}>{t("common.cancel")}</Button>}<Button className="h-11 w-full px-5 font-semibold shadow-sm sm:w-auto" onClick={run} disabled={running}><Play className="h-4 w-4 shrink-0 fill-current" /> {running ? t("agents.running") : t("agents.run")}</Button></div>} />
            <div className="space-y-4 px-5 py-5">
              <div>
                <label htmlFor="task-select" className="mb-1.5 block text-sm font-medium text-slate-700">{t("agents.taskLabel")}</label>
                <Select id="task-select" value={taskId} onChange={(v) => { setTaskId(v); reset(); }} disabled={running} ariaLabel={t("agents.taskLabel")}
                  options={AGENT_TASKS.map((x, i) => ({ value: x.id, label: t(`agents.task${i}`) }))} />
                <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-sm italic text-slate-600">“{task.query}”</p>
                {(running || done) && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-slate-600">{t("agents.progressLabel", { n: progress })}</p>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={t("agents.progressLabel", { n: progress })}>
                      <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Flow visualization */}
              <div className="rounded-lg border border-line bg-slate-50/60 p-4">
                <div className="flex flex-col items-center">
                  {AGENT_DEFS.map((a, i) => {
                    const Icon = AGENT_ICONS[a.id];
                    const isBlocked = blocked && i > 1;
                    const isActive = !isBlocked && activeIdx === i;
                    const isDone = !isBlocked && activeIdx > i;
                    return (
                      <div key={a.id} className="flex w-full flex-col items-center">
                        <button onClick={() => setSelectedAgent(a.id)} className={cn("flex w-full max-w-md items-center gap-3 rounded-lg border px-4 py-3 text-start transition-all", isActive ? "border-brand bg-white shadow-card ring-2 ring-brand/30" : isDone ? "border-line bg-white" : "border-line bg-white/70")}>
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-white" style={{ backgroundColor: AGENT_PALETTE[a.id] ?? a.color }}><Icon className="h-4 w-4" /></span>
                          <span className="min-w-0 flex-1">
                            <span className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">{i + 1}. {t(`agents.name.${a.id}`)}
                              {isDone && <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />}
                              {isActive && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-brand" />}
                            </span>
                            <span className="block truncate text-xs text-slate-500">{t(`agents.short.${a.id}`)}</span>
                            {i === 0 && <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-brand">{t("agents.tapToInspect")} <ChevronDown className="h-3 w-3" /></span>}
                          </span>
                          {isBlocked ? (
                            <Badge tone="red" className="shrink-0">{t("agents.statusNotInvoked")}</Badge>
                          ) : (
                            <Badge tone={isActive ? "green" : isDone ? "green" : "slate"} className="shrink-0">{isActive ? t("agents.statusRunning") : isDone ? t("agents.statusComplete") : t("agents.statusIdle")}</Badge>
                          )}
                        </button>
                        {i < AGENT_DEFS.length - 1 && <ArrowDown className={cn("my-1 h-4 w-4", activeIdx > i && !(blocked && i + 1 > 1) ? "text-brand" : "text-slate-500")} />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {done && (
                <div className={cn("rounded-md p-4 text-sm leading-relaxed", blocked ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-900")}>
                  {blocked ? <><strong>{t("agents.resultBlockedTitle")}</strong> {t("agents.resultBlockedBody")}</> : <><strong>{t("agents.resultVerifiedTitle")}</strong> {t("agents.resultVerifiedBody")}</>}
                  <div className="mt-3">
                    {blocked ? (
                      <a href="/app/security" className="inline-flex min-h-[44px] items-center font-medium text-red-800 underline">{t("agents.nextStepSecurity")}</a>
                    ) : (
                      <a href={`/app/ask?q=${encodeURIComponent(task.query)}`} className="inline-flex min-h-[44px] items-center font-medium text-emerald-900 underline">{t("agents.nextStepAsk")}</a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Execution log */}
          <Card className="mt-5">
            <CardHeader title={t("agents.logTitle")} sub={t("agents.logSub")} />
            <div className="max-h-[520px] space-y-4 overflow-y-auto px-5 py-5 pe-4 scrollbar-thin">
              {locale === "ur" && <p className="rounded-md bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">{t("agents.logNote")}</p>}
              {activeIdx === -1 && !done ? (
                <p className="text-sm text-slate-500">{t("agents.logEmpty")}</p>
              ) : steps.map((s, i) => {
                const visible = i < activeIdx || (done && i < steps.length);
                if (!visible) return null;
                const agent = AGENT_DEFS.find((a) => a.name === s.agent)!;
                return (
                  <div key={i} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ backgroundColor: AGENT_PALETTE[agent.id] ?? agent.color }}>{i + 1}</span>
                    <div className="min-w-0 flex-1 rounded-md border border-line bg-white p-3.5">
                      <p className="text-sm font-semibold text-slate-900">{t(`agents.name.${agent.id}`)}</p>
                      <ul className="mt-1.5 space-y-1">{s.lines.map((l, j) => <li key={j} className="break-words font-mono text-xs leading-relaxed text-slate-600" dir="ltr">{l}</li>)}</ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Agent detail */}
        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader title={t("agents.directoryTitle")} sub={t("agents.directorySub")} />
            <div className="divide-y divide-slate-100">
              {AGENT_DEFS.map((a, i) => {
                const Icon = AGENT_ICONS[a.id];
                const notUsed = blocked && i > 1;
                return (
                  <button key={a.id} onClick={() => setSelectedAgent(a.id)} className={cn("flex w-full items-center gap-3 px-5 py-3.5 text-start hover:bg-slate-50", selectedAgent === a.id && "bg-slate-50")}>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white" style={{ backgroundColor: AGENT_PALETTE[a.id] ?? a.color }}><Icon className="h-4 w-4" /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-900">{t(`agents.name.${a.id}`)}</span><span className="block text-xs text-slate-500">{notUsed ? t("agents.notUsedBlocked") : t("agents.operational")}</span></span>
                    <span className={cn("h-2 w-2 rounded-full", notUsed ? "bg-slate-300" : "bg-emerald-500")} title={notUsed ? t("agents.notUsedBlocked") : t("agents.operational")} />
                  </button>
                );
              })}
            </div>
          </Card>
          {selectedAgent && (() => {
            const a = AGENT_DEFS.find((x) => x.id === selectedAgent)!;
            const Icon = AGENT_ICONS[a.id];
            const selectedNotUsed = blocked && AGENT_DEFS.findIndex((x) => x.id === selectedAgent) > 1;
            const d = {
              role: t(`agents.detail.${a.id}.role`),
              inputs: t(`agents.detail.${a.id}.inputs`),
              outputs: t(`agents.detail.${a.id}.outputs`),
              checks: t(`agents.detail.${a.id}.checks`),
            };
            return (
              <Card>
                <div className="border-b border-line px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-md text-white" style={{ backgroundColor: AGENT_PALETTE[a.id] ?? a.color }}><Icon className="h-5 w-5" /></span>
                    <div><h3 className="text-[15px] font-semibold text-slate-900">{t(`agents.name.${a.id}`)}</h3><p className="text-xs text-slate-500">{selectedNotUsed ? t("agents.notUsedBlocked") : t("agents.operational")} · {t("agents.detailLatency")}</p></div>
                  </div>
                </div>
                <div className="space-y-3.5 px-5 py-5 text-sm">
                  <p className="leading-relaxed text-slate-700">{d.role}</p>
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("agents.detailInputs")}</p><p className="mt-0.5 text-slate-700">{d.inputs}</p></div>
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("agents.detailOutputs")}</p><p className="mt-0.5 text-slate-700">{d.outputs}</p></div>
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("agents.detailChecks")}</p><p className="mt-0.5 text-slate-700">{d.checks}</p></div>
                </div>
              </Card>
            );
          })()}
          <Card className="bg-ink-900 p-5 text-white">
            <h3 className="text-sm font-semibold">{t("agents.whyTitle")}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{t("agents.whyBody")}</p>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

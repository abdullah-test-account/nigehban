"use client";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

type ToastKind = "success" | "info" | "error";
interface Toast { id: number; title: string; body?: string; kind: ToastKind; }
const Ctx = createContext<(title: string, body?: string, kind?: ToastKind) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((title: string, body?: string, kind: ToastKind = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, title, body, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 end-4 z-[100] flex w-[min(92vw,360px)] flex-col gap-2" role="status" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
              className="flex items-start gap-3 rounded-lg border border-line bg-white p-3 shadow-card">
              {t.kind === "success" ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" /> : t.kind === "error" ? <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" /> : <Info className="mt-0.5 h-5 w-5 shrink-0 text-ink-700" />}
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-semibold text-slate-900">{t.title}</p>
                {t.body && <p className="mt-0.5 break-words text-xs leading-relaxed text-slate-600">{t.body}</p>}
              </div>
              <button onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} aria-label="Dismiss notification" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-500 hover:text-slate-700"><X className="h-4 w-4" /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

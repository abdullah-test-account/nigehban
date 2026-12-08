"use client";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Toasts are colour-coded by status in both themes so the kind reads at a
// glance: green for success, red for errors, amber for warnings, blue for
// info. Every kind gets a tinted background, a coloured border with a thicker
// leading accent edge, a tinted icon chip and matching text colours.
type ToastKind = "success" | "info" | "error" | "warning";
interface Toast { id: number; title: string; body?: string; kind: ToastKind; }
const Ctx = createContext<(title: string, body?: string, kind?: ToastKind) => void>(() => {});
export const useToast = () => useContext(Ctx);

const KIND_STYLES: Record<ToastKind, { box: string; chip: string; icon: ReactNode; title: string; body: string; close: string }> = {
  success: {
    box: "border border-emerald-300 border-s-4 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950",
    chip: "bg-emerald-100 dark:bg-emerald-900",
    icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />,
    title: "text-emerald-950 dark:text-emerald-50",
    body: "text-emerald-800 dark:text-emerald-200",
    close: "text-emerald-700 hover:text-emerald-900 dark:text-emerald-300 dark:hover:text-emerald-100",
  },
  error: {
    box: "border border-red-300 border-s-4 bg-red-50 dark:border-red-700 dark:bg-red-950",
    chip: "bg-red-100 dark:bg-red-900",
    icon: <XCircle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />,
    title: "text-red-950 dark:text-red-50",
    body: "text-red-800 dark:text-red-200",
    close: "text-red-700 hover:text-red-900 dark:text-red-300 dark:hover:text-red-100",
  },
  warning: {
    box: "border border-amber-300 border-s-4 bg-amber-50 dark:border-amber-700 dark:bg-amber-950",
    chip: "bg-amber-100 dark:bg-amber-900",
    icon: <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />,
    title: "text-amber-950 dark:text-amber-50",
    body: "text-amber-800 dark:text-amber-200",
    close: "text-amber-700 hover:text-amber-900 dark:text-amber-300 dark:hover:text-amber-100",
  },
  info: {
    box: "border border-blue-300 border-s-4 bg-blue-50 dark:border-blue-700 dark:bg-blue-950",
    chip: "bg-blue-100 dark:bg-blue-900",
    icon: <Info className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />,
    title: "text-blue-950 dark:text-blue-50",
    body: "text-blue-800 dark:text-blue-200",
    close: "text-blue-700 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-100",
  },
};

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
          {toasts.map((t) => {
            const s = KIND_STYLES[t.kind];
            return (
              <motion.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                className={cn("flex items-start gap-3 rounded-lg p-3 shadow-card", s.box)}>
                <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-md", s.chip)}>{s.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className={cn("break-words text-sm font-semibold", s.title)}>{t.title}</p>
                  {t.body && <p className={cn("mt-0.5 break-words text-xs leading-relaxed", s.body)}>{t.body}</p>}
                </div>
                <button onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} aria-label="Dismiss notification" className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-md", s.close)}><X className="h-4 w-4" /></button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

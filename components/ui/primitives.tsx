"use client";
import { type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes, forwardRef } from "react";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export function Button({ className, variant = "primary", size = "md", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "dark"; size?: "sm" | "md" | "lg" }) {
  const variants = {
    primary: "bg-brand text-white hover:bg-brand-dark",
    secondary: "bg-ink-900 text-white hover:bg-ink-800",
    dark: "bg-ink-900 text-white hover:bg-ink-800",
    outline: "border border-line bg-white text-slate-800 hover:bg-slate-50",
    ghost: "text-slate-700 hover:bg-slate-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };
  const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", lg: "h-11 px-5 text-sm" };
  return <button className={cn("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-slate-200 disabled:text-slate-500 disabled:hover:bg-slate-200", variants[variant], sizes[size], className)} {...props} />;
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn("h-10 w-full rounded-md border border-line bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500", className)} {...props} />;
});
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cn("w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500", className)} {...props} />;
});

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-lg border border-line bg-white shadow-card", className)}>{children}</div>;
}
export function CardHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="min-w-0"><h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>{sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}</div>
      {action && <div className="w-full shrink-0 sm:w-auto">{action}</div>}
    </div>
  );
}
export function Badge({ className, children, tone = "slate" }: { className?: string; children: ReactNode; tone?: "slate" | "green" | "red" | "amber" | "blue" | "navy" | "purple" }) {
  const tones: Record<string, string> = {
    slate: "bg-slate-100 text-slate-700", green: "bg-emerald-50 text-emerald-700", red: "bg-red-50 text-red-700",
    amber: "bg-amber-50 text-amber-800", blue: "bg-blue-50 text-blue-700", navy: "bg-ink-900 text-white", purple: "bg-violet-50 text-violet-700",
  };
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", tones[tone], className)}>{children}</span>;
}
export function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return <div className="mb-4"><h2 className="text-lg font-semibold text-slate-900">{title}</h2>{sub && <p className="mt-0.5 text-sm text-slate-500">{sub}</p>}</div>;
}
export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-500">{icon}</div>
      <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
export function Stat({ label, value, delta, trend, icon }: { label: string; value: string; delta?: string; trend?: "up" | "down" | "flat"; icon: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 text-[28px] font-semibold leading-none text-slate-900">{value}</p>
          {delta && (trend ? (
            <p className="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-700">
              {trend === "up" ? <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" /> : trend === "down" ? <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" /> : <Minus className="h-3.5 w-3.5" aria-hidden="true" />}
              {delta}
            </p>
          ) : (
            <p className="mt-2 text-xs text-slate-500">{delta}</p>
          ))}
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand">{icon}</div>
      </div>
    </Card>
  );
}

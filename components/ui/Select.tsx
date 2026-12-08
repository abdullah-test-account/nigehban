"use client";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// Shared styled dropdown, used everywhere a choice is offered instead of a
// native select element: same look in light and dark mode, same behaviour on
// mobile, keyboard accessible (arrows, Enter, Escape) and closes on
// outside click. The trigger shows the selected option's label. Options may
// carry a swatch (a colour dot shown before the label, used by the theme
// picker).
export interface SelectOption { value: string; label: string; swatch?: string; }

export function Select({ value, onChange, options, ariaLabel, id, disabled = false, className, buttonClassName }: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open ]);

  const choose = (v: string) => { onChange(v); setOpen(false); setHighlight(-1); };
  const onTriggerKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(true); setHighlight(Math.max(0, options.findIndex((o) => o.value === value))); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setOpen(true); setHighlight(options.length - 1); }
  };
  const onOptionKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((i + 1) % options.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((i - 1 + options.length) % options.length); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(options[i].value); }
  };

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button type="button" id={id} disabled={disabled} aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open}
        onClick={() => setOpen((o) => !o)} onKeyDown={onTriggerKey}
        className={cn("flex h-11 w-full items-center justify-between gap-2 rounded-md border border-line bg-white px-3 text-sm text-slate-900 transition-colors hover:border-slate-300 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:bg-[#101F33] dark:text-slate-100 dark:hover:border-slate-600 dark:disabled:bg-slate-800", buttonClassName)}>
        <span className="min-w-0 truncate">{selected?.swatch && <span className="me-2 inline-block h-3.5 w-3.5 rounded-full border border-black/10 align-[-2px]" style={{ backgroundColor: selected.swatch }} />}{selected ? selected.label : value}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-slate-500 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul role="listbox" aria-label={ariaLabel} className="absolute z-50 mt-1 max-h-60 min-w-44 w-full overflow-y-auto rounded-lg border border-line bg-white py-1 shadow-card dark:border-slate-700 dark:bg-[#101F33]">
          {options.map((o, i) => (
            <li key={o.value} role="option" aria-selected={o.value === value}>
              <button type="button" onClick={() => choose(o.value)} onKeyDown={(e) => onOptionKey(e, i)} onMouseEnter={() => setHighlight(i)}
                className={cn("flex w-full items-center justify-between gap-2 px-3 py-2.5 text-start text-sm text-slate-800 dark:text-slate-100",
                  o.value === value ? "bg-brand-light font-semibold text-brand dark:bg-emerald-950 dark:text-emerald-300" : "hover:bg-slate-50 dark:hover:bg-slate-800",
                  highlight === i && o.value !== value && "bg-slate-100 dark:bg-slate-800")}>
                <span className="min-w-0 truncate">{o.swatch && <span className="me-2 inline-block h-3.5 w-3.5 rounded-full border border-black/10 align-[-2px]" style={{ backgroundColor: o.swatch }} />}{o.label}</span>
                {o.value === value && <Check className="h-4 w-4 shrink-0" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

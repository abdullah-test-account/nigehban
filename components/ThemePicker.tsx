"use client";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useTheme, THEMES } from "@/lib/theme";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Accent theme picker, redesigned as a swatch-only palette: the header
// trigger shows only the current colour dot (plus a chevron), and the menu
// is a grid of colour dots with no visible names. Colour names appear only
// as hover tooltips (title) and screen-reader labels, never as text. The
// selected swatch carries a white check and a ring. Used in the app header
// and in Settings → Appearance; the choice persists under
// nigehban-theme-color.
export function ThemePicker({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open ]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label={t("settings.themePickerLabel")} aria-haspopup="true" aria-expanded={open}
        className="flex h-11 items-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-slate-600 transition-colors hover:border-slate-300 dark:bg-[#101F33] dark:text-slate-200 dark:hover:border-slate-600">
        <span className="h-5 w-5 shrink-0 rounded-full border border-black/10" style={{ backgroundColor: theme.hex }} aria-hidden="true" />
        <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="menu" aria-label={t("settings.themePickerLabel")} className="absolute end-0 z-50 mt-2 w-48 rounded-lg border border-line bg-white p-2 shadow-card dark:border-slate-700 dark:bg-[#101F33]">
          <div className="grid grid-cols-4 gap-2">
            {THEMES.map((th) => {
              const selected = th.id === theme.id;
              return (
                <button key={th.id} type="button" role="menuitemradio" aria-checked={selected} title={th.name} aria-label={th.name}
                  onClick={() => { setTheme(th.id); setOpen(false); }}
                  className={cn("flex h-9 w-9 items-center justify-center rounded-full border border-black/10 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-brand", selected && "ring-2 ring-slate-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-[#101F33]")}>
                  <span className="flex h-full w-full items-center justify-center rounded-full" style={{ backgroundColor: th.hex }}>
                    {selected && <Check className="h-4 w-4 text-white" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

import { twMerge } from "tailwind-merge";

// Merges class lists and drops overridden Tailwind utilities (e.g. a Card
// passed "bg-ink-900" must beat the Card's own "bg-white", otherwise the
// dark card renders white and its pale text becomes unreadable).
export function cn(...parts: (string | false | null | undefined)[]) { return twMerge(parts.filter(Boolean).join(" ")); }
export function copyText(text: string) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); return Promise.resolve();
}

export function cn(...parts: (string | false | null | undefined)[]) { return parts.filter(Boolean).join(" "); }
export function copyText(text: string) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); return Promise.resolve();
}

// localStorage helpers for demo persistence
// Brand renamed to Nigehban (Dec 2026): keys are nigehban-* with no legacy
// fallback, so demo data saved under the old brand name is not carried over.
export function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
export function save(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full/blocked */ }
}
export const KEYS = {
  user: "nigehban-user",
  conversations: "nigehban-conversations",
  savedAnswers: "nigehban-saved-answers",
  bookmarks: "nigehban-bookmarks",
  securityHistory: "nigehban-security-history",
  notifications: "nigehban-notifications",
  drafts: "nigehban-drafts",
  settings: "nigehban-settings",
  activity: "nigehban-activity",
  sidebarCollapsed: "nigehban-sidebar-collapsed",
  themeColor: "nigehban-theme-color",
};
export interface Settings { name: string; email: string; language: "en" | "ur"; dark: boolean; emailNotif: boolean; securityNotif: boolean; weeklyDigest: boolean; }
export const DEFAULT_SETTINGS: Settings = { name: "Abdullah", email: "abdullah@example.pk", language: "en", dark: false, emailNotif: true, securityNotif: true, weeklyDigest: false };
export function downloadFile(filename: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
export function fmtDate(d: Date) { return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }

// Append one real activity entry (newest first, capped at 50). Reads the raw
// stored log, never the seeded fallback, so the first real entry replaces
// the seed examples instead of mixing with them.
export function logActivity(item: { kind: string; title: string; detail: string }) {
  if (typeof window === "undefined") return;
  try {
    let prev: { id: string; kind: string; title: string; detail: string; time: string }[] = [];
    const raw = localStorage.getItem(KEYS.activity);
    if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) prev = parsed; }
    const entry = { id: `act-${Date.now()}-${Math.floor(Math.random() * 1e6)}`, kind: item.kind, title: item.title, detail: item.detail, time: fmtDate(new Date()) };
    localStorage.setItem(KEYS.activity, JSON.stringify([entry, ...prev].slice(0, 50)));
  } catch { /* storage full/blocked */ }
}

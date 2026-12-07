// localStorage helpers for demo persistence
// Brand renamed Qanoon AI -> MeraHaq (Dec 2026): keys moved qanoon-* -> merahq-*.
// load() falls back to the old key once so existing demo data is not lost.
const LEGACY_PREFIX = "qanoon-";
export function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    let raw = localStorage.getItem(key);
    if (!raw && key.startsWith("merahaq-")) raw = localStorage.getItem(LEGACY_PREFIX + key.slice("merahaq-".length));
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
export function save(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full/blocked */ }
}
export const KEYS = {
  user: "merahaq-user",
  conversations: "merahaq-conversations",
  savedAnswers: "merahaq-saved-answers",
  bookmarks: "merahaq-bookmarks",
  securityHistory: "merahaq-security-history",
  notifications: "merahaq-notifications",
  drafts: "merahaq-drafts",
  settings: "merahaq-settings",
  activity: "merahaq-activity",
};
export interface Settings { name: string; email: string; language: "en" | "ur"; dark: boolean; emailNotif: boolean; securityNotif: boolean; weeklyDigest: boolean; }
export const DEFAULT_SETTINGS: Settings = { name: "Abdullah Khan", email: "abdullah.khan@example.pk", language: "en", dark: false, emailNotif: true, securityNotif: true, weeklyDigest: false };
export function downloadFile(filename: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
export function fmtDate(d: Date) { return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }

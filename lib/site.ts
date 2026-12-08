// Temporary (2026-12-08): the public marketing site is hidden — only the web
// app (/app/*) is in use. The marketing pages check this flag and redirect to
// /app. Their original code is kept in place, gated by this flag.
// To unhide the public site later, set PUBLIC_SITE_HIDDEN to false.
export const PUBLIC_SITE_HIDDEN = true;

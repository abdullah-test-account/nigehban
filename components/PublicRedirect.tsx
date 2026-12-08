"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Temporary (2026-12-08): the public marketing site is hidden — only the web
// app is in use. Marketing routes render this component, which sends the
// visitor to /app. The original marketing page code stays in its file, gated
// by PUBLIC_SITE_HIDDEN in lib/site.ts — set that flag to false to unhide it.
export default function PublicRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/app"); }, [router]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <p className="text-sm text-slate-600">Redirecting to the app…</p>
    </div>
  );
}

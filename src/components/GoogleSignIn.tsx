"use client";

import { useEffect, useState } from "react";
import { getProviders, signIn } from "next-auth/react";

export function GoogleSignIn({ link = false, destination = "/dashboard" }: { link?: boolean; destination?: string }) {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    getProviders().then(providers => setEnabled(!!providers?.google)).catch(() => setFailed(true));
  }, []);

  async function start() {
    setBusy(true);
    setFailed(false);
    try {
      if (link) {
        const response = await fetch("/api/settings/link-google", {
          method: "POST", headers: { "x-link-google": "1" },
        });
        if (!response.ok) throw new Error();
      }
      await signIn("google", { callbackUrl: link ? "/settings" : destination });
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }

  if (!enabled) return null;
  return (
    <div className={link ? "mt-4" : "mb-5"}>
      <button type="button" disabled={busy} onClick={start}
        className="flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50 disabled:opacity-60">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"/>
          <path fill="#FBBC05" d="M5.84 14.11A6.61 6.61 0 0 1 5.84 9.9V7.05H2.18a11 11 0 0 0 0 9.9Z"/>
          <path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.57 10.57 0 0 0 12 1a11 11 0 0 0-9.82 6.05L5.84 9.9C6.71 7.29 9.14 5.36 12 5.36Z"/>
        </svg>
        {busy ? "Opening Google…" : link ? "Link Google account" : "Continue with Google"}
      </button>
      {failed && <p role="alert" className="mt-2 text-sm text-rose-700">Could not open Google. Please try again.</p>}
      {!link && <div className="mt-5 flex items-center gap-3 text-xs text-slate-500"><hr className="flex-1" />or use email<hr className="flex-1" /></div>}
    </div>
  );
}

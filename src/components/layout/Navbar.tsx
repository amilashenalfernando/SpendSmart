"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useSession, signOut } from "next-auth/react";

const sections = [
  ["overview", "Overview"], ["features", "Features"],
  ["use-cases", "Use cases"], ["security", "Security"],
];

export function Navbar() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const action = "inline-flex items-center justify-center px-4 h-10 rounded-full text-xs font-bold";
  const primary = action + " bg-[#0C0D1E] text-white hover:bg-[#292b49]";
  const signOutButton = (
    <button className={action + " text-slate-600 hover:text-rose-600"} onClick={() => signOut({ callbackUrl: "/login" })}>
      Sign Out
    </button>
  );
  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 lg:px-8 pt-4"
      onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      <nav aria-label="Main" className="relative max-w-6xl mx-auto flex items-center justify-between px-4 md:px-6 py-3.5 bg-white/95 backdrop-blur-xl border border-violet-100 rounded-full shadow-sm">
        <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2 font-extrabold text-xl tracking-tight">
          <span aria-hidden="true" className="grid place-items-center h-8 w-8 rounded-full bg-[#0C0D1E] text-[#A78BFA]">+</span>
          <span>Spend<span className="text-[#7C4AF4]">Smart</span></span>
        </Link>
        <button type="button" aria-controls="main-menu" aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}
          className="grid place-items-center h-10 w-10 rounded-full bg-purple-50 text-violet-800 md:hidden">
          {open ? <X /> : <Menu />}
        </button>
        <div id="main-menu" className={`${open ? "flex" : "hidden"} absolute top-full inset-x-0 mt-2 flex-col gap-1 rounded-3xl border border-violet-100 bg-white p-4 shadow-lg md:contents`}>
          <div className="flex flex-col md:flex-row md:gap-4 lg:gap-8 text-[13px] font-semibold text-slate-600">
            {sections.map(([id, label]) => (
              <Link key={id} href={`#${id}`} onClick={() => setOpen(false)} className="py-3 hover:text-violet-700">
                {label}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {status === "loading" ? <div className="w-28 h-10 bg-purple-50 animate-pulse rounded-full" /> :
              session ? <>
                <Link href="/dashboard" className={primary}>Dashboard</Link>
                {signOutButton}
              </> : <>
                <Link href="/login" className={action + " border border-violet-200 text-slate-700"}>Sign In</Link>
                <Link href="/register" className={primary}>Get Started</Link>
              </>}
          </div>
        </div>
      </nav>
    </header>
  );
}

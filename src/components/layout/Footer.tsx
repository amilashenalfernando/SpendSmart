"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { 
  ArrowUpRight, 
  ShieldCheck, 
  Sparkles, 
  Lock, 
  ExternalLink
} from "lucide-react";

export function Footer() {
  const { data: session } = useSession();

  const [connected, setConnected] = useState<boolean | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/health", { cache: "no-store", signal: controller.signal })
      .then(async res => setConnected(res.ok && (await res.json()).database === "connected"))
      .catch(() => { if (!controller.signal.aborted) setConnected(false); });
    return () => controller.abort();
  }, []);

  return (
    <footer className="relative bg-[#080915] text-slate-400 overflow-hidden border-t border-white/10">
      {/* Ambient background glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#7C4AF4]/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-16 pb-12 relative z-10">
        {/* Main Grid: 4 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-16 border-b border-white/10">
          
          {/* Col 1: Brand & Value (5 cols on lg) */}
          <div className="lg:col-span-5 space-y-5">
            <Link 
              href="/" 
              className="inline-flex items-center gap-2.5 group"
            >
              <div className="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center font-bold text-base shadow-sm group-hover:scale-105 group-hover:bg-[#7C4AF4] transition-all duration-300">
                <span className="text-[#A78BFA] group-hover:text-white font-black transition-colors">+</span>
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-white">
                Spend<span className="text-[#7C4AF4]">Smart</span>
              </span>
            </Link>

            <p className="text-sm text-slate-400 font-medium leading-relaxed max-w-sm">
              Track income, spending, budgets, and savings in Sri Lankan rupees.
            </p>

            {/* Micro Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold text-slate-300">
                <span>🇱🇰</span>
                <span>Optimized for Sri Lanka (LKR)</span>
              </div>
              <div role="status" className="rounded-full bg-white/5 px-3 py-1 text-[11px] font-bold">
                {connected === null ? "Checking database…" : connected
                  ? <span className="text-emerald-400">Database connected at page load</span>
                  : <span className="text-amber-300">Database check failed</span>}
              </div>
            </div>
          </div>

          {/* Col 2: Platform Links (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm font-semibold">
              <li>
                <Link href="/#overview" className="hover:text-[#A78BFA] transition-colors">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-[#A78BFA] transition-colors">
                  Capabilities
                </Link>
              </li>
              <li>
                <Link href="/#use-cases" className="hover:text-[#A78BFA] transition-colors">
                  Use Cases
                </Link>
              </li>
              <li>
                <Link href="/#security" className="hover:text-[#A78BFA] transition-colors">
                  Security Vault
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Solutions (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white">
              Solutions
            </h4>
            <ul className="space-y-2.5 text-sm font-semibold text-slate-400">
              <li>
                <span className="hover:text-white transition-colors cursor-default">Weekly Allowance</span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-default">Monthly Budgets</span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-default">Savings Vault</span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-default">PDF Statements</span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-default">Real-time Ledger</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Quick Launch Card (3 cols) */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 space-y-4 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#A78BFA]">
                  Instant Access
                </span>
                <Sparkles size={14} className="text-[#A78BFA]" />
              </div>
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                Take institutional control of your rupee finances today.
              </p>
              <div>
                {session ? (
                  <Link 
                    href="/dashboard"
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7C4AF4] hover:bg-[#6837DE] active:scale-98 text-white font-bold text-xs tracking-wide transition-all shadow-md shadow-purple-900/30"
                  >
                    Launch Dashboard <ArrowUpRight size={14} />
                  </Link>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link 
                      href="/register"
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7C4AF4] hover:bg-[#6837DE] active:scale-98 text-white font-bold text-xs tracking-wide transition-all shadow-md shadow-purple-900/30"
                    >
                      Get Started Free <ArrowUpRight size={14} />
                    </Link>
                    <Link 
                      href="/login"
                      className="w-full text-center py-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors"
                    >
                      Sign in to Account →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Tier: Copyright, Attribution & Security */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-500">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <p>© {new Date().getFullYear()} SpendSmart. All Rights Reserved.</p>
            <span className="hidden sm:inline text-white/20">•</span>
            <p className="flex items-center gap-1.5 text-slate-400">
              Crafted with precision by{" "}
              <a
                href="https://www.linkedin.com/in/amilashenalfernando"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-white hover:text-[#A78BFA] transition-colors inline-flex items-center gap-1 underline underline-offset-4 decoration-[#7C4AF4]/50"
              >
                Amila Fernando
                <ExternalLink size={11} className="text-[#A78BFA]" />
              </a>
            </p>
          </div>

          <div className="flex items-center gap-4 text-slate-400 font-semibold">
            <span className="flex items-center gap-1 text-[11px]">
              <ShieldCheck size={14} className="text-emerald-400" /> Password hashing
            </span>
            <span className="text-white/20">•</span>
            <span className="flex items-center gap-1 text-[11px]">
              <Lock size={12} className="text-[#A78BFA]" /> Account sign-in
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
}

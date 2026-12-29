"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, LayoutDashboard } from "lucide-react";

export function HeroButtons() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center gap-4 mb-12">
        <div className="w-48 h-14 bg-purple-100/60 rounded-full animate-pulse" />
      </div>
    );
  }

  if (session) {
    return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
        <Link href="/dashboard" className="inline-flex items-center justify-center bg-[#0C0D1E] text-white w-full sm:w-auto px-3 sm:px-10 h-14 text-base font-extrabold rounded-full shadow-xl shadow-purple-900/15 hover:shadow-2xl hover:scale-[1.02] transition-all gap-2">
            <LayoutDashboard size={20} className="text-[#A78BFA]" />
            Go to Dashboard <ArrowRight size={18} />
          </Link>
        <Link href="/transactions" className="inline-flex items-center justify-center bg-white w-full sm:w-auto px-3 sm:px-10 h-14 text-base font-extrabold rounded-full border-2 border-violet-200 hover:border-[#7C4AF4] hover:bg-white text-[#0C0D1E] shadow-sm hover:scale-[1.02] transition-all">
            View Transactions
          </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
      <Link href="/register" className="inline-flex items-center justify-center bg-[#0C0D1E] text-white w-full sm:w-auto px-3 sm:px-10 h-14 text-base font-extrabold rounded-full shadow-xl shadow-purple-900/15 hover:shadow-2xl hover:scale-[1.02] transition-all gap-2">
          Create Free Account <ArrowRight size={18} />
        </Link>
      <Link href="/login" className="inline-flex items-center justify-center bg-white w-full sm:w-auto px-3 sm:px-10 h-14 text-base font-extrabold rounded-full border-2 border-violet-200 hover:border-[#7C4AF4] hover:bg-white text-[#0C0D1E] shadow-sm hover:scale-[1.02] transition-all">
          Sign In
        </Link>
    </div>
  );
}

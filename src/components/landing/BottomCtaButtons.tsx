"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, LayoutDashboard } from "lucide-react";

export function BottomCtaButtons() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="pt-4 flex items-center justify-center">
        <div className="w-48 h-12 bg-white/10 rounded-full animate-pulse" />
      </div>
    );
  }

  if (session) {
    return (
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link href="/dashboard" className="w-full sm:w-auto px-3 sm:px-8 h-12 sm:h-14 rounded-full bg-[#7C4AF4] hover:bg-[#6E3BF0] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/45 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2">
            <LayoutDashboard size={18} className="text-[#A78BFA]" />
            Return to Dashboard <ArrowRight size={18} />
          </Link>
        <Link href="/transactions" className="w-full sm:w-auto px-3 sm:px-8 h-12 sm:h-14 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/20 backdrop-blur-md font-bold text-sm sm:text-base tracking-wide hover:border-white/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center">
            View Transactions
          </Link>
      </div>
    );
  }

  return (
    <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
      <Link href="/register" className="w-full sm:w-auto px-3 sm:px-8 h-12 sm:h-14 rounded-full bg-[#7C4AF4] hover:bg-[#6E3BF0] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/45 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2">
          Create Free Account <ArrowRight size={18} />
        </Link>
      <Link href="/login" className="w-full sm:w-auto px-3 sm:px-8 h-12 sm:h-14 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/20 backdrop-blur-md font-bold text-sm sm:text-base tracking-wide hover:border-white/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center">
          Sign In to Dashboard
        </Link>
    </div>
  );
}

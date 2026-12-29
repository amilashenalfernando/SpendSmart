"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { 
  ArrowRight, 
  ShieldCheck, 
  Lock, 
  Eye, 
  EyeOff, 
  KeyRound,
  CheckCircle2, 
  ArrowLeft
} from "lucide-react";

function ForgotPasswordForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryEmail = searchParams.get("email") || "";

  const [token, setToken] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const readToken = () => setToken(new URLSearchParams(window.location.hash.slice(1)).get("token") || "");
    readToken();
    window.addEventListener("hashchange", readToken);
    return () => window.removeEventListener("hashchange", readToken);
  }, []);
  const [email, setEmail] = useState(queryEmail);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();

    if (token && newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    if (token && newPassword !== confirmPassword) {
      toast.error("Passwords do not match. Please verify.");
      return;
    }

    setNotice("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(token
          ? { action: "reset", token, newPassword }
          : { action: "request", email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setNotice(data.message || "Failed to reset password.");
        setIsLoading(false);
        return;
      }

      if (token) {
        toast.success(data.message);
        router.replace("/login");
      } else {
        setNotice(data.message);
        setIsLoading(false);
      }
    } catch {
      toast.error("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#FAF9FD]">
      {/* Main Split-Screen Container */}
      <div className="w-full max-w-5xl rounded-[36px] bg-white border border-violet-200/80 shadow-bloom overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        
        {/* Left Showcase Column */}
        <div className="hidden lg:flex lg:col-span-5 bg-[#0C0D1E] text-white p-10 flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#7C4AF4]/25 rounded-full blur-[90px] -mr-20 -mt-20 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-indigo-600/20 rounded-full blur-[80px] -ml-20 -mb-20 pointer-events-none" />

          {/* Top Brand Header */}
          <div className="relative z-10 space-y-6">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center font-bold text-base shadow-sm group-hover:scale-105 transition-transform">
                <span className="text-[#A78BFA] font-black">+</span>
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-white">
                Spend<span className="text-[#A78BFA]">Smart</span>
              </span>
            </Link>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/10 text-[#DDD5FC] text-xs font-bold">
              <KeyRound size={14} className="text-[#A78BFA]" />
              <span>Self-Service Password Recovery</span>
            </div>

            <div className="space-y-2 pt-2">
              <h2 className="text-3xl font-black tracking-tight text-white leading-tight">
                Secure Account Recovery.
              </h2>
              <p className="text-xs text-slate-400 font-medium leading-relaxed">
                We’ll send a single-use link to your registered email address. The link expires in 15 minutes.
              </p>
            </div>
          </div>

          {/* 3D Visual Inset */}
          <div className="relative z-10 my-6 rounded-2xl overflow-hidden border border-white/10 aspect-video shadow-lg">
            <Image
              src="/images/hero-coins.jpg"
              alt="Security Artwork"
              fill
              sizes="(min-width: 1024px) 360px, 1px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-bold text-white drop-shadow">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Email recovery
              </span>
              <span className="text-[#A78BFA]">15-minute link</span>
            </div>
          </div>

          {/* Bottom Badges */}
          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-emerald-400" /> Single-use link
            </span>
            <span className="flex items-center gap-1.5">
              <Lock size={14} className="text-[#A78BFA]" /> Secure Storage
            </span>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between mb-8">
              <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#7C4AF4] transition-colors">
                <ArrowLeft size={15} /> Back to Sign In
              </Link>

              <Link href="/" className="lg:hidden flex items-center gap-2 group">
                <div className="w-8 h-8 rounded-full bg-[#0C0D1E] text-white flex items-center justify-center font-bold text-sm">
                  <span className="text-[#A78BFA] font-black">+</span>
                </div>
                <span className="font-extrabold text-xl text-[#0C0D1E]">
                  Spend<span className="text-[#7C4AF4]">Smart</span>
                </span>
              </Link>
            </div>

            <div className="space-y-2 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-100 text-[#7C4AF4] flex items-center justify-center mb-4">
                <KeyRound size={22} />
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-[#0C0D1E] tracking-tight">
                Reset Password
              </h1>
              <p className="text-sm text-slate-500 font-medium">
                {token ? "Choose a new password for your account." : "For password accounts, request a link by email. If you joined with Google, sign in with Google instead."}
              </p>
            </div>

            {notice && <p role="status" className="mb-5 text-sm text-violet-800">{notice}</p>}
            {!configured && !token ? (
              <div role="status" className="rounded-2xl bg-violet-50 p-5 text-sm text-violet-950">
                Email recovery is currently unavailable. No reset email has been sent.
                <Link className="mt-3 block font-bold underline" href="/login">Return to sign in</Link>
              </div>
            ) : <form onSubmit={handleReset} className="space-y-5">
              {!token ? (
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-700 block pl-0.5">
                  Account Email Address
                </label>
                <input
                  id="email" autoComplete="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="flex h-13 w-full rounded-2xl border border-violet-200/90 bg-[#FAF9FD] px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C4AF4]/50 focus:border-[#7C4AF4] focus:bg-white transition-all shadow-sm"
                />
              </div>

              ) : <>
              <div className="space-y-1.5">
                <label htmlFor="newPassword" className="text-xs font-bold uppercase tracking-wider text-slate-700 block pl-0.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="newPassword" autoComplete="new-password"
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter at least 8 characters"
                    required
                    minLength={8}
                    className="flex h-13 w-full rounded-2xl border border-violet-200/90 bg-[#FAF9FD] px-4 pr-12 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C4AF4]/50 focus:border-[#7C4AF4] focus:bg-white transition-all shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors p-1"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="confirmPassword" className="text-xs font-bold uppercase tracking-wider text-slate-700 block pl-0.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword" autoComplete="new-password"
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    required
                    minLength={8}
                    className="flex h-13 w-full rounded-2xl border border-violet-200/90 bg-[#FAF9FD] px-4 pr-12 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C4AF4]/50 focus:border-[#7C4AF4] focus:bg-white transition-all shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors p-1"
                    title={showConfirm ? "Hide password" : "Show password"}
                  >
                    {showConfirm ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              </>}
              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-14 rounded-full bg-[#0C0D1E] hover:bg-[#1A1C3B] active:scale-[0.99] text-white font-extrabold text-base tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-purple-900/10 hover:shadow-2xl transition-all disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Please wait…
                    </span>
                  ) : (
                    <>
                      {token ? "Update Password" : "Send Reset Link"} <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </div>
            </form>}
          </div>

          {/* Bottom Switcher Callout */}
          <div className="mt-10 pt-6 border-t border-violet-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5 text-slate-600">
              <CheckCircle2 size={16} className="text-emerald-500" />
              Email verification required
            </span>

            <Link 
              href="/login" 
              className="font-bold text-[#7C4AF4] hover:text-[#6733DE] transition-colors"
            >
              Remember your password? Sign In →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RecoveryForm({ configured }: { configured: boolean }) {
  return (
    <Suspense fallback={
      <div className="min-h-screen w-full flex items-center justify-center bg-[#FAF9FD]">
        <div className="w-8 h-8 border-3 border-[#7C4AF4] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <ForgotPasswordForm configured={configured} />
    </Suspense>
  );
}

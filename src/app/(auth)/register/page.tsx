"use client";

import { GoogleSignIn } from "@/components/GoogleSignIn";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { 
  ArrowRight, 
  ShieldCheck, 
  Lock, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  Sparkles,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (!isSuccess) return;
    if (countdown <= 0) {
      router.push(`/login?registered=true&email=${encodeURIComponent(email)}`);
      return;
    }
    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [isSuccess, countdown, email, router]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match. Please verify your password.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long for security.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (res.ok) {
        setIsSuccess(true);
        toast.success("Account created successfully! Welcome to SpendSmart.");
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to register account.");
      }
    } catch {
      toast.error("An error occurred during registration. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#FAF9FD]">
      {/* Main Split-Screen Container */}
      <div className="w-full max-w-5xl rounded-[36px] bg-white border border-violet-200/80 shadow-bloom overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        
        {/* ===================================================================== */}
        {/* LEFT CREATIVE SHOWCASE COLUMN */}
        {/* ===================================================================== */}
        <div className="hidden lg:flex lg:col-span-5 bg-[#0C0D1E] text-white p-10 flex-col justify-between relative overflow-hidden">
          {/* Ambient blur glow */}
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
              <span>🇱🇰</span>
              <span>LKR Multi-Category Ledger</span>
            </div>

            <div className="space-y-2 pt-2">
              <h2 className="text-3xl font-black tracking-tight text-white leading-tight">
                Start Growing Your Wealth Today.
              </h2>
              <p className="text-xs text-slate-400 font-medium leading-relaxed">
                Join our private financial intelligence workspace. Track every rupee, automate spending thresholds, and unlock deep visual reporting.
              </p>
            </div>
          </div>

          {/* 3D Visual Inset */}
          <div className="relative z-10 my-6 rounded-2xl overflow-hidden border border-white/10 aspect-video shadow-lg">
            <Image
              src="/images/flower-coin.jpg"
              alt="Capital that grows"
              fill
              sizes="(min-width: 1024px) 360px, 1px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-bold text-white drop-shadow">
              <span className="text-white">Capital That Grows</span>
              <span className="text-emerald-400">PostgreSQL ledger</span>
            </div>
          </div>

          {/* Bottom Security Badges */}
          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-emerald-400" /> Hashed passwords
            </span>
            <span className="flex items-center gap-1.5">
              <Lock size={14} className="text-[#A78BFA]" /> Account sign-in
            </span>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* RIGHT INTERACTIVE CONTENT (REGISTRATION FORM OR SUCCESS CELEBRATION) */}
        {/* ===================================================================== */}
        <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-between bg-white">
          
          {isSuccess ? (
            /* ================================================================= */
            /* SUCCESS CELEBRATION SCREEN                                        */
            /* ================================================================= */
            <div className="py-6 flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-400 my-auto">
              {/* Pulsing Emerald Glow Badge */}
              <div className="relative mb-6">
                <div className="absolute inset-0 rounded-full bg-emerald-400/30 blur-2xl animate-pulse" />
                <div className="w-22 h-22 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-xl shadow-emerald-500/25 relative z-10 p-5">
                  <CheckCircle2 size={50} strokeWidth={2.5} />
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-3">
                <Sparkles size={14} className="text-emerald-500" />
                Account Created Successfully
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-[#0C0D1E] tracking-tight mb-2">
                Welcome to SpendSmart, {name}!
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-md mx-auto mb-6">
                Your private financial workspace has been provisioned and secured on the cloud ledger.
              </p>

              {/* Account Provision Details Card */}
              <div className="w-full max-w-md rounded-2xl bg-[#FAF9FD] border border-violet-100 p-4 space-y-2.5 text-left mb-6 shadow-sm">
                <div className="flex items-center justify-between text-xs py-1 border-b border-violet-100/60">
                  <span className="text-slate-500 font-medium">Registered Email</span>
                  <span className="font-bold text-[#0C0D1E] truncate max-w-[220px]">{email}</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1 border-b border-violet-100/60">
                  <span className="text-slate-500 font-medium">Currency Ledger</span>
                  <span className="font-bold text-[#7C4AF4] flex items-center gap-1">
                    <span>🇱🇰</span> Sri Lankan Rupee (LKR)
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-slate-500 font-medium">Password storage</span>
                  <span className="font-bold text-emerald-600 flex items-center gap-1">
                    <ShieldCheck size={14} /> bcrypt hashing
                  </span>
                </div>
              </div>

              {/* Auto-Redirect Action & Countdown */}
              <div className="w-full max-w-md space-y-3">
                <button
                  type="button"
                  onClick={() => router.push(`/login?registered=true&email=${encodeURIComponent(email)}`)}
                  className="w-full h-14 rounded-full bg-[#0C0D1E] hover:bg-[#1A1C3B] active:scale-[0.99] text-white font-extrabold text-base tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-purple-900/10 hover:shadow-2xl transition-all"
                >
                  Proceed to Sign In <ArrowRight size={19} />
                </button>

                <p className="text-xs text-slate-400 font-semibold flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Auto-redirecting to sign in in <span className="text-[#7C4AF4] font-black">{countdown}s</span>...
                </p>
              </div>
            </div>
          ) : (
            /* ================================================================= */
            /* REGISTRATION FORM                                                 */
            /* ================================================================= */
            <div>
              <div className="flex items-center justify-between mb-8">
                <Link href="/" className="lg:hidden flex items-center gap-2 group">
                  <div className="w-8 h-8 rounded-full bg-[#0C0D1E] text-white flex items-center justify-center font-bold text-sm">
                    <span className="text-[#A78BFA] font-black">+</span>
                  </div>
                  <span className="font-extrabold text-xl text-[#0C0D1E]">
                    Spend<span className="text-[#7C4AF4]">Smart</span>
                  </span>
                </Link>

                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 ml-auto">
                  <span>Already registered?</span>
                  <Link 
                    href="/login" 
                    className="px-3.5 py-1.5 rounded-full bg-purple-50 text-[#7C4AF4] font-bold hover:bg-[#7C4AF4] hover:text-white transition-all"
                  >
                    Sign In
                  </Link>
                </div>
              </div>

              <div className="space-y-2 mb-8">
                <h1 className="text-3xl sm:text-4xl font-black text-[#0C0D1E] tracking-tight">
                  Create Account
                </h1>
                <p className="text-sm text-slate-500 font-medium">
                  Set up your personal or enterprise money management workspace.
                </p>
              </div>

              <GoogleSignIn />
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-slate-700 block pl-0.5">
                    Full Name
                  </label>
                  <input
                    id="name" autoComplete="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kasun Perera"
                    required
                    className="flex h-12 w-full rounded-2xl border border-violet-200/90 bg-[#FAF9FD] px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C4AF4]/50 focus:border-[#7C4AF4] focus:bg-white transition-all shadow-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-700 block pl-0.5">
                    Email Address
                  </label>
                  <input
                    id="email" autoComplete="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="flex h-12 w-full rounded-2xl border border-violet-200/90 bg-[#FAF9FD] px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C4AF4]/50 focus:border-[#7C4AF4] focus:bg-white transition-all shadow-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-slate-700 block pl-0.5">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="password" autoComplete="new-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 8 characters"
                        required
                        className="flex h-12 w-full rounded-2xl border border-violet-200/90 bg-[#FAF9FD] px-4 pr-10 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C4AF4]/50 focus:border-[#7C4AF4] focus:bg-white transition-all shadow-sm"
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors p-1"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="confirmPassword" className="text-xs font-bold uppercase tracking-wider text-slate-700 block pl-0.5">
                      Confirm Password
                    </label>
                    <input
                      id="confirmPassword" autoComplete="new-password"
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      required
                      className="flex h-12 w-full rounded-2xl border border-violet-200/90 bg-[#FAF9FD] px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C4AF4]/50 focus:border-[#7C4AF4] focus:bg-white transition-all shadow-sm"
                    />
                  </div>
                </div>

                {/* Large, Confident Register Button */}
                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-14 rounded-full bg-[#0C0D1E] hover:bg-[#1A1C3B] active:scale-[0.99] text-white font-extrabold text-base tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-purple-900/10 hover:shadow-2xl transition-all disabled:opacity-50"
                  >
                    {isLoading ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Creating Account...
                      </span>
                    ) : (
                      <>
                        Create Free Account <ArrowRight size={19} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {!isSuccess && (
            <div className="mt-8 pt-6 border-t border-violet-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1.5 text-slate-600">
                <CheckCircle2 size={16} className="text-emerald-500" />
                Free forever plan • No credit card required
              </span>

              <Link 
                href="/login" 
                className="font-bold text-[#7C4AF4] hover:text-[#6733DE] transition-colors"
              >
                Already registered? Sign In →
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

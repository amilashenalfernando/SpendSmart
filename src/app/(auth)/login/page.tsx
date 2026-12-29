"use client";

import { GoogleSignIn } from "@/components/GoogleSignIn";

import { useState, useEffect, useRef, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { 
  ArrowRight, 
  ShieldCheck, 
  Lock, 
  Eye, 
  EyeOff, 
  Sparkles, 
  CheckCircle2, 
} from "lucide-react";

function LoginForm() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const requested = searchParams.get("callbackUrl") || "";
  const destination = /^\/(dashboard|reports|transactions|settings)(\?[^#]*)?$/.test(requested) ? requested : "/dashboard";
  const registered = searchParams.get("registered") === "true";
  const queryEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(queryEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (queryEmail) {
      setEmail(queryEmail);
    }
    if (registered) {
      toast.success("Account created successfully! Please enter your password.", {
        id: "registered-welcome",
        duration: 5000,
      });
      // Focus password field automatically
      setTimeout(() => {
        passwordInputRef.current?.focus();
      }, 300);
    }
  }, [registered, queryEmail]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await signIn("credentials", {
      redirect: false,
      email: email.trim().toLowerCase(),
      password,
    });

    setIsLoading(false);

    if (!result?.ok || result.error) {
      toast.error("Invalid email or password. Please try again.");
    } else {
      toast.success("Welcome back! Launching your financial workspace...");
      window.location.assign(destination);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#FAF9FD]">
      {/* Main Split-Screen Container */}
      <div className="w-full max-w-5xl rounded-[36px] bg-white border border-violet-200/80 shadow-bloom overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        
        {/* ===================================================================== */}
        {/* LEFT CREATIVE SHOWCASE COLUMN (BloomFi Aesthetic) */}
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
              <span>Optimized for Sri Lanka (LKR)</span>
            </div>

            <div className="space-y-2 pt-2">
              <h2 className="text-3xl font-black tracking-tight text-white leading-tight">
                Where Money Grows & Thrives.
              </h2>
              <p className="text-xs text-slate-400 font-medium leading-relaxed">
                Check your balance, review recent transactions, and compare your spending across categories.
              </p>
            </div>
          </div>

          {/* 3D Visual Inset */}
          <div className="relative z-10 my-6 rounded-2xl overflow-hidden border border-white/10 aspect-video shadow-lg">
            <Image
              src="/images/hero-coins.jpg"
              alt="Where Money Grows Artwork"
              fill
              sizes="(min-width: 1024px) 360px, 1px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-bold text-white drop-shadow">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Password sign-in
              </span>
              <span className="text-[#A78BFA]">Personal ledger</span>
            </div>
          </div>

          {/* Bottom Security Badges */}
          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-emerald-400" /> Hashed passwords
            </span>
            <span className="flex items-center gap-1.5">
              <Lock size={14} className="text-[#A78BFA]" /> Account access
            </span>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* RIGHT INTERACTIVE LOGIN FORM */}
        {/* ===================================================================== */}
        <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-between bg-white">
          
          {/* Top Form Header */}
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
                <span>New user?</span>
                <Link 
                  href="/register" 
                  className="font-bold text-[#7C4AF4] hover:underline"
                >
                  Create an account →
                </Link>
              </div>
            </div>

            {/* CELEBRATION NOTIFICATION BANNER (Triggered when arriving from registration) */}
            {registered && (
              <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3.5 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex-shrink-0 flex items-center justify-center font-bold shadow-md shadow-emerald-500/25">
                  <Sparkles size={20} />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-emerald-950">
                      Account Created Successfully!
                    </h3>
                    <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-800 tracking-wider">
                      Ready
                    </span>
                  </div>
                  <p className="text-xs text-emerald-800 font-medium leading-relaxed">
                    Welcome to SpendSmart! Your account has been created. Enter your password below to access your account.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-2 mb-8">
              <h1 className="text-3xl sm:text-4xl font-black text-[#0C0D1E] tracking-tight">
                Sign In
              </h1>
              <p className="text-sm text-slate-500 font-medium">
                Enter your email and password to access your dashboard.
              </p>
            </div>

            {/* Login Form */}
            {error && <p role="alert" className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
              {error === "OAuthAccountNotLinked"
                ? "Google is not linked to this account. Sign in with your password, then open Settings and link the same email address."
                : "Sign-in was not completed. Try again or use your email and password."}
            </p>}
            <GoogleSignIn destination={destination} />
            <form onSubmit={handleLogin} className="space-y-5">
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
                  className="flex h-13 w-full rounded-2xl border border-violet-200/90 bg-[#FAF9FD] px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C4AF4]/50 focus:border-[#7C4AF4] focus:bg-white transition-all shadow-sm"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between pl-0.5">
                  <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                    Password
                  </label>
                  <Link
                    href={`/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ""}`}
                    className="text-xs font-bold text-[#7C4AF4] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                
                <div className="relative">
                  <input
                    id="password" autoComplete="current-password"
                    ref={passwordInputRef}
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your account password"
                    required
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

              {/* Large, Confident Sign In Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-14 rounded-full bg-[#0C0D1E] hover:bg-[#1A1C3B] active:scale-[0.99] text-white font-extrabold text-base tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-purple-900/10 hover:shadow-2xl transition-all disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Authenticating...
                    </span>
                  ) : (
                    <>
                      Sign In <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Bottom Switcher Callout */}
          <div className="mt-10 pt-6 border-t border-violet-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5 text-slate-600">
              <CheckCircle2 size={16} className="text-emerald-500" />
              Sign in to access your ledger
            </span>

            <Link 
              href="/register" 
              className="font-bold text-[#7C4AF4] hover:text-[#6733DE] transition-colors"
            >
              Don&apos;t have an account? Sign Up →
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen w-full flex items-center justify-center bg-[#FAF9FD]">
        <div className="w-8 h-8 border-3 border-[#7C4AF4] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}

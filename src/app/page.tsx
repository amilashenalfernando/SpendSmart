import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroButtons } from "@/components/landing/HeroButtons";
import { BottomCtaButtons } from "@/components/landing/BottomCtaButtons";
import { 
  ShieldCheck, 
  Zap, 
  Lock, 
  Sparkles, 
  Layers, 
  CheckCircle2, 
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9FD] text-[#0C0D1E] antialiased selection:bg-purple-100 selection:text-purple-900">
      <Navbar />

      <main className="flex-grow pt-24 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
          
          {/* ========================================================================= */}
          {/* HERO CONTAINER (Inspired by BloomFi) */}
          {/* ========================================================================= */}
          <section id="overview" className="scroll-mt-28 mt-4 pt-12 md:pt-16 pb-12 px-6 md:px-12 rounded-[36px] bg-gradient-to-b from-[#F5F2FE] via-[#ECE7FD] to-[#FAF8FF] border border-violet-200/60 shadow-sm relative overflow-hidden text-center">
            {/* Ambient background glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple-400/15 rounded-full blur-3xl pointer-events-none" />

            {/* Subtle Pill Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-violet-200 text-xs font-bold text-[#6733DE] mb-6 shadow-sm">
              <span className="text-[#7C4AF4] font-black">+</span>
              <span>Next-Gen Money Intelligence</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-[#0C0D1E] tracking-tight leading-[1.05] mb-6 max-w-4xl mx-auto">
              Where Money Grows
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-8 font-medium leading-relaxed">
              Track income and expenses, set a spending budget, and see how much you’re saving each month.
            </p>

            {/* Hero Buttons */}
            <HeroButtons />

            {/* Hero 3D Render Display */}
            <div className="relative mx-auto max-w-4xl rounded-[28px] overflow-hidden border border-violet-200/80 shadow-2xl shadow-purple-900/10 group">
              <div className="relative aspect-[16/9] w-full">
                <Image
                  src="/images/hero-coins.jpg"
                  alt="Where Money Grows - SpendSmart 3D Metallic Coins in Lavender Meadow"
                  fill
                  sizes="(max-width: 960px) 90vw, 896px"
                  priority
                  className="object-cover group-hover:scale-[1.01] transition-transform duration-700 ease-out"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-white text-xs font-semibold drop-shadow-md">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Personal finance tracker
                </span>
                <span className="opacity-80">SpendSmart</span>
              </div>
            </div>
          </section>


          {/* ========================================================================= */}
          {/* "WHAT IS SPENDSMART?" SECTION */}
          {/* ========================================================================= */}
          <section id="features" className="scroll-mt-28 grid grid-cols-1 md:grid-cols-12 gap-8 items-start py-4">
            <div className="md:col-span-6 space-y-4">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0C0D1E] tracking-tight">
                What is SpendSmart?
              </h2>
              <div>
                <Link href="#use-cases" className="inline-flex items-center rounded-full bg-[#0C0D1E] text-white px-7 h-11 font-extrabold text-xs uppercase tracking-wider">
                  Explore Platform
                </Link>
              </div>
            </div>

            <div className="md:col-span-6">
              <p className="text-lg sm:text-xl md:text-2xl font-medium text-slate-700 leading-snug">
                SpendSmart keeps your transactions, budgets, and savings in one place. See where your money goes with spending charts and monthly reports.
              </p>
            </div>
          </section>


          {/* ========================================================================= */}
          {/* FEATURE CARDS ROW (Matching BloomFi 3-Card Layout) */}
          {/* ========================================================================= */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Card 1: Wide light lavender card with 3D Flower & Coin */}
            <div className="lg:col-span-6 rounded-[32px] bg-gradient-to-br from-[#EAE6FE] via-[#F4F1FE] to-[#FAF8FF] border border-violet-200 p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden group shadow-sm hover:border-violet-300 transition-all duration-300">
              <div className="relative z-10 max-w-xs space-y-3">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0C0D1E] tracking-tight">
                  Capital that grows
                </h3>
                <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
                  Record deposits and withdrawals separately from everyday spending, so you can track your savings over time.
                </p>
              </div>

              {/* Visual artwork inset */}
              <div className="mt-8 relative w-full aspect-square max-w-[280px] sm:max-w-[320px] mx-auto rounded-3xl overflow-hidden border border-white/60 shadow-lg group-hover:scale-105 transition-transform duration-500">
                <Image
                  src="/images/flower-coin.jpg"
                  alt="Capital that grows - Echinacea purple flower with metallic coin"
                  fill
                  sizes="(max-width: 640px) 280px, 320px"
                  className="object-cover"
                />
              </div>
            </div>

            {/* Card 2 & 3: Deep midnight obsidian cards */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Card 2 */}
              <div className="rounded-[32px] bg-[#0C0D1E] border border-white/10 p-8 sm:p-9 flex flex-col justify-between text-white shadow-midnight group hover:border-[#7C4AF4]/50 transition-all duration-300">
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-[#A78BFA] mb-6">
                    <Zap size={20} />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-3 text-white">
                    Your available <br />balance
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 font-medium leading-relaxed">
                    See how expenses and savings transfers affect the money you have left to spend.
                  </p>
                </div>

                <div className="pt-8 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                  <span>Cash flow</span>
                  <span className="text-emerald-400 font-bold">Wallet balance</span>
                </div>
              </div>

              {/* Card 3 */}
              <div className="rounded-[32px] bg-[#0C0D1E] border border-white/10 p-8 sm:p-9 flex flex-col justify-between text-white shadow-midnight group hover:border-[#7C4AF4]/50 transition-all duration-300">
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-[#A78BFA] mb-6">
                    <Layers size={20} />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-3 text-white">
                    Spending <br />by category
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 font-medium leading-relaxed">
                    Choose a category for each purchase and compare monthly totals in your reports.
                  </p>
                </div>

                <div className="pt-8 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                  <span>Monthly trends</span>
                  <span className="text-[#A78BFA] font-bold">Category charts</span>
                </div>
              </div>
            </div>
          </section>


          {/* ========================================================================= */}
          {/* TRUSTED TICKER / BADGES */}
          {/* ========================================================================= */}
          <section id="security" className="scroll-mt-28 py-8 border-y border-violet-100 flex flex-col md:flex-row items-center justify-between gap-6 text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span className="text-slate-400 shrink-0">
              Account security
            </span>
            <div className="flex flex-wrap items-center justify-center md:justify-end gap-6 sm:gap-10 text-slate-700">
              <span className="flex items-center gap-1.5"><ShieldCheck size={16} className="text-[#7C4AF4]" /> HASHED PASSWORDS</span>
              <span className="flex items-center gap-1.5"><Lock size={16} className="text-[#7C4AF4]" /> SIGN-IN REQUIRED</span>
              <span className="flex items-center gap-1.5"><Zap size={16} className="text-[#7C4AF4]" /> SESSION CHECKS</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 size={16} className="text-[#7C4AF4]" /> ACCOUNT-ONLY REPORTS</span>
            </div>
          </section>


          {/* ========================================================================= */}
          {/* USE CASES SECTION (Matching BloomFi classical architectural render) */}
          {/* ========================================================================= */}
          <section id="use-cases" className="scroll-mt-28 space-y-10">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#7C4AF4] mb-2">
                SpendSmart in Action
              </p>
              <h2 className="text-3xl sm:text-5xl font-black text-[#0C0D1E] tracking-tight mb-4">
                Use cases
              </h2>
              <p className="text-base text-slate-600 font-medium leading-relaxed">
                Track personal spending or keep a record of freelance income and expenses.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Business Showcase Card with Bank Illustration */}
              <div className="lg:col-span-7 rounded-[36px] bg-white border border-violet-200/80 p-8 sm:p-12 shadow-sm flex flex-col justify-between group hover:shadow-bloom transition-all">
                <div className="space-y-4 mb-8">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-[#7C4AF4] text-xs font-bold uppercase tracking-wider">
                    Commercial & Growth
                  </div>
                  <h3 className="text-3xl font-extrabold text-[#0C0D1E] tracking-tight">
                    Business & Freelance
                  </h3>
                  <p className="text-slate-600 font-medium leading-relaxed">
                    Track payments from clients, categorize expenses, and export a PDF statement for your records.
                  </p>
                  <div>
                    <details className="text-sm">
                      <summary className="cursor-pointer font-bold text-violet-700">Learn more</summary>
                      <p className="mt-3 text-slate-600">Add the client name to each transaction title. Search for that name in Transactions, choose a month, then select Export Statement to download all matching entries.</p>
                    </details>
                  </div>
                </div>

                {/* 3D Bank Inset */}
                <div className="relative w-full aspect-video rounded-3xl overflow-hidden border border-violet-100 shadow-md">
                  <Image
                    src="/images/vault-bank.jpg"
                    alt="Business banking illustration with classical portico columns in lavender field"
                    fill
                    sizes="(max-width: 1023px) 90vw, 540px"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>

              {/* Personal Wealth & Households Card */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <div className="rounded-[36px] bg-white border border-violet-200/80 p-8 sm:p-10 shadow-sm flex-1 flex flex-col justify-between hover:shadow-bloom transition-all">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-[#7C4AF4] text-xs font-bold uppercase tracking-wider">
                      Personal Mastery
                    </div>
                    <h3 className="text-2xl font-extrabold text-[#0C0D1E] tracking-tight">
                      Individual Wealth
                    </h3>
                    <p className="text-slate-600 text-sm font-medium leading-relaxed">
                      Transform ambiguous spending into structured savings. Set weekly or monthly budgets, receive automatic progress indicators, and never wonder where your money went.
                    </p>
                  </div>

                  <div className="pt-6">
                    <Link href="/register" className="flex justify-center rounded-full bg-violet-50 py-3 text-sm text-violet-800 font-bold">
                      Start Personal Plan
                    </Link>
                  </div>
                </div>

                <div className="rounded-[36px] bg-[#0C0D1E] border border-white/10 p-8 sm:p-10 shadow-midnight text-white flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#A78BFA]">
                      Financial Intelligence
                    </span>
                    <h3 className="text-2xl font-extrabold text-white tracking-tight">
                      Instant Statements & Audits
                    </h3>
                    <p className="text-slate-400 text-sm font-medium leading-relaxed">
                      Compare income and expenses across six months, review spending by category, and download monthly PDF statements.
                    </p>
                  </div>

                  <div className="pt-6">
                    <Link href="/reports" className="flex items-center justify-center rounded-full bg-white px-3 py-3 text-center text-sm text-slate-900 font-bold hover:bg-slate-100">
                      Explore Reports & Analytics
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>



          {/* ========================================================================= */}
          {/* BOTTOM CALL TO ACTION */}
          {/* ========================================================================= */}
          <section className="rounded-[36px] bg-[#0C0D1E] p-10 sm:p-16 text-center text-white relative overflow-hidden shadow-2xl border border-white/10">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-[#7C4AF4]/25 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#A78BFA] text-xs font-bold uppercase tracking-wider">
                <Sparkles size={14} /> Get Started in Seconds
              </span>
              
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                Take control of your wealth today.
              </h2>
              
              <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                Create a free account to start tracking your income and spending.
              </p>

              <BottomCtaButtons />
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </div>
  );
}

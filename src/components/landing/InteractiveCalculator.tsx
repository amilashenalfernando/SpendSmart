"use client";

import { useState } from "react";
import { ArrowRight, Sparkles, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function InteractiveCalculator() {
  // Localized Sri Lankan figures in LKR
  const [monthlyIncome, setMonthlyIncome] = useState(150000);
  const [monthlyExpense, setMonthlyExpense] = useState(90000);

  const monthlySavings = monthlyIncome - monthlyExpense;
  const savingsRate = monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 100) : 0;
  const annualSavings = monthlySavings * 12;
  const threeYearCompound = Math.round(annualSavings * 3 * 1.12); // ~12% realistic Sri Lankan high-yield FD / Treasury bill rate

  return (
    <div id="calculator" className="glass-card p-8 md:p-12 border-violet-200/70 shadow-bloom">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10 pb-8 border-b border-violet-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-[#7C4AF4] text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles size={13} /> Sri Lankan Wealth Simulator (LKR)
          </div>
          <h3 className="text-2xl md:text-3xl font-extrabold text-[#0C0D1E] tracking-tight">
            See your rupee savings grow in real-time.
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Simulate how intelligent tracking turns monthly cashflow into high-yield compounding wealth in Sri Lanka.
          </p>
        </div>

        <Link href="/register">
          <Button variant="midnight" size="md" className="gap-2 shrink-0">
            Start Tracking <ArrowRight size={16} />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* Sliders */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="font-bold text-slate-700">Estimated Monthly Income (LKR)</span>
              <span className="font-extrabold text-[#7C4AF4] text-base">Rs. {monthlyIncome.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="30000"
              max="500000"
              step="5000"
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(Number(e.target.value))}
              className="w-full h-2.5 bg-violet-100 rounded-lg appearance-none cursor-pointer accent-[#7C4AF4]"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-semibold">
              <span>Rs. 30,000</span>
              <span>Rs. 500,000+</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="font-bold text-slate-700">Estimated Monthly Expenses (LKR)</span>
              <span className="font-extrabold text-slate-900 text-base">Rs. {monthlyExpense.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="20000"
              max="400000"
              step="2500"
              value={monthlyExpense}
              onChange={(e) => setMonthlyExpense(Number(e.target.value))}
              className="w-full h-2.5 bg-violet-100 rounded-lg appearance-none cursor-pointer accent-[#7C4AF4]"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-semibold">
              <span>Rs. 20,000</span>
              <span>Rs. 400,000+</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white text-[#7C4AF4] flex items-center justify-center font-bold shadow-sm">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Projected Savings Rate</p>
                <p className="text-lg font-extrabold text-[#0C0D1E]">{savingsRate}% of Income</p>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">
              {savingsRate > 30 ? "Optimal Health" : "Growth Potential"}
            </span>
          </div>
        </div>

        {/* Projection Display */}
        <div className="rounded-[28px] bg-[#0C0D1E] p-8 text-white relative overflow-hidden shadow-midnight">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#7C4AF4]/20 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          
          <p className="text-[#A78BFA] text-xs font-bold uppercase tracking-widest mb-1">
            Compound Wealth Projections
          </p>
          <h4 className="text-3xl font-extrabold tracking-tight mb-6 text-white">
            Rs. {annualSavings.toLocaleString()}
            <span className="text-sm font-semibold text-slate-400 ml-2">/ annual net savings</span>
          </h4>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
            <div>
              <p className="text-xs text-slate-400 font-medium">1-Year Liquid Reserve</p>
              <p className="text-xl font-bold text-white mt-1">Rs. {annualSavings.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-[#A78BFA] font-medium">3-Year High-Yield Growth</p>
              <p className="text-xl font-bold text-[#A78BFA] mt-1">Rs. {threeYearCompound.toLocaleString()}</p>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mt-6 leading-relaxed">
            *Simulated with disciplined expense tracking and standard Sri Lankan treasury/fixed-deposit yield accruals.
          </p>
        </div>
      </div>
    </div>
  );
}

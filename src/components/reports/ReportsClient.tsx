"use client";

import { summarizeLedger } from "@/lib/ledger";

import { useMemo } from "react";
import { format, getDaysInMonth } from "date-fns";
import { 
  ShieldCheck, 
  Sparkles, 
  PieChart as PieIcon, 
  BarChart3, 
  LineChart as LineIcon,
  CheckCircle2,
  Info,
  Calendar,
  Layers,
} from "lucide-react";
import { Transaction } from "@prisma/client";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { MonthlyBarChart } from "@/components/charts/MonthlyBarChart";
import { CategoryPieChart } from "@/components/charts/CategoryPieChart";
import { SpendingLineChart } from "@/components/charts/SpendingLineChart";
import { MonthSelector } from "@/components/ui/MonthSelector";
import { DownloadReportButton } from "@/components/reports/DownloadReportButton";
import { PDFReportTemplate } from "@/components/reports/PDFReportTemplate";

const CATEGORY_ICONS: Record<string, string> = {
  FOOD: "🍱", 
  TRANSPORT: "🚗", 
  HOUSING: "🏠", 
  HEALTH: "💊",
  EDUCATION: "📚", 
  ENTERTAINMENT: "🎬", 
  SHOPPING: "🛍️", 
  OTHER: "📦"
};

interface ReportsClientProps {
  user: { name?: string | null; email?: string | null };
  targetDateStr: string;
  currentMonthTransactions: Transaction[];
  sixMonthsTransactions: Transaction[];
  prevMonthTransactions: Transaction[];
}

export function ReportsClient({
  user,
  targetDateStr,
  currentMonthTransactions,
  sixMonthsTransactions,
  prevMonthTransactions,
}: ReportsClientProps) {
  const { formatAmount } = useCurrency();
  const targetDate = useMemo(() => new Date(targetDateStr), [targetDateStr]);

  const metrics = useMemo(() => {
    const { totalIncome: income, totalExpenses: expenses, netBalance: net, savingsRate,
      vaultSavings: savingsTransfers, walletBalance, categories: catTotals } = summarizeLedger(currentMonthTransactions);
    const daysInMonth = getDaysInMonth(targetDate);
    const dailyAvg = expenses > 0 ? Math.round(expenses / daysInMonth) : 0;

    // Previous month calculations
    const { totalIncome: prevIncome, totalExpenses: prevExpenses } = summarizeLedger(prevMonthTransactions);

    const incomeGrowth = prevIncome > 0 
      ? Math.round(((income - prevIncome) / prevIncome) * 100) 
      : null;
    const expenseGrowth = prevExpenses > 0 
      ? Math.round(((expenses - prevExpenses) / prevExpenses) * 100) 
      : null;

    // Sort categories by expenditure
    const sortedCategories = Object.entries(catTotals)
      .map(([cat, data]) => ({
        category: cat,
        total: data.total,
        count: data.count,
        percent: expenses > 0 ? Math.round((data.total / expenses) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);

    const topCategory = sortedCategories[0] || null;

    return {
      income,
      expenses,
      net,
      savingsRate,
      savingsTransfers, walletBalance,
      dailyAvg,
      incomeGrowth,
      expenseGrowth,
      sortedCategories,
      topCategory,
      totalEntries: currentMonthTransactions.length,
    };
  }, [currentMonthTransactions, prevMonthTransactions, targetDate]);

  const reportTitle = `SpendSmart_Audit_${format(targetDate, "yyyyMM")}`;

  return (
    <div className="space-y-8">
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & MONTH NAVIGATOR */}
      {/* ========================================================================= */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-[#7C4AF4] text-xs font-bold uppercase tracking-wider mb-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Financial Intelligence &amp; Audits
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-[#0C0D1E] tracking-tight">
            Financial <span className="text-[#7C4AF4]">Reports</span>
          </h1>
          <p className="text-slate-500 mt-1.5 text-sm font-medium max-w-xl">
            In-depth statement audits, cashflow efficiency indicators, and multi-month trends.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <MonthSelector defaultMonth={format(targetDate, "yyyy-MM")} />
          <DownloadReportButton 
            reportName={reportTitle} 
            targetId="pdf-report-template" 
            buttonText="Download PDF Statement"
            className="shadow-sm"
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. EXECUTIVE AUDIT HERO BANNER (MIDNIGHT LUXURY BENTO) */}
      {/* ========================================================================= */}
      <div className="relative overflow-hidden rounded-[32px] bg-[#0C0D1E] p-8 md:p-10 text-white shadow-midnight border border-white/10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#7C4AF4]/25 rounded-full blur-[110px] -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/15 rounded-full blur-[90px] -ml-20 -mb-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A78BFA] uppercase tracking-wider mb-3">
              <Calendar size={14} />
              <span>Statement Period • {format(targetDate, "MMMM yyyy")}</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white mb-3">
              {metrics.net >= 0 ? "+" : ""}{formatAmount(metrics.net)}
            </h2>
            <p className="mb-3 text-xs text-slate-300">
              Wallet change: {formatAmount(metrics.walletBalance)} · Net vault transfers: {formatAmount(metrics.savingsTransfers)}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300">
              <span className="text-emerald-400 flex items-center gap-1.5 font-bold">
                <CheckCircle2 size={15} />
                {metrics.savingsRate}% Net savings rate
              </span>
              <span>•</span>
              <span className="text-[#DDD5FC]">
                {metrics.totalEntries} Transactions
              </span>
              <span>•</span>
              <span className="text-slate-400">
                Daily Burn Rate: <strong className="text-white">{formatAmount(metrics.dailyAvg)}/day</strong>
              </span>
            </div>
          </div>

          {/* Quick Metrics Bar Inside Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full lg:w-auto">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <span className="text-[10px] font-extrabold text-[#A78BFA] uppercase tracking-wider block">
                Total Inflow
              </span>
              <span className="text-lg font-black text-emerald-400 block mt-1">
                +{formatAmount(metrics.income)}
              </span>
              {metrics.incomeGrowth !== null && (
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {metrics.incomeGrowth >= 0 ? `+${metrics.incomeGrowth}%` : `${metrics.incomeGrowth}%`} vs last mo
                </span>
              )}
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <span className="text-[10px] font-extrabold text-[#A78BFA] uppercase tracking-wider block">
                Total Outflow
              </span>
              <span className="text-lg font-black text-rose-400 block mt-1">
                -{formatAmount(metrics.expenses)}
              </span>
              {metrics.expenseGrowth !== null && (
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {metrics.expenseGrowth <= 0 ? `${metrics.expenseGrowth}%` : `+${metrics.expenseGrowth}%`} vs last mo
                </span>
              )}
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm col-span-2 sm:col-span-1">
              <span className="text-[10px] font-extrabold text-[#A78BFA] uppercase tracking-wider block">
                Top Outgoing
              </span>
              <span className="text-lg font-black text-white block mt-1 truncate">
                {metrics.topCategory 
                  ? `${CATEGORY_ICONS[metrics.topCategory.category] || "📦"} ${metrics.topCategory.category}`
                  : "None"}
              </span>
              <span className="text-[10px] text-slate-400 mt-1 block">
                {metrics.topCategory ? `${metrics.topCategory.percent}% of outgoings` : "0 expenses"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. AUTOMATED FINANCIAL INTELLIGENCE & SMART AUDIT INSIGHTS */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Insight 1: Cashflow Health */}
        <div className="glass-card p-6 border-violet-100 hover:border-violet-300 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#7C4AF4]">
                Cashflow Health
              </span>
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#7C4AF4] flex items-center justify-center border border-purple-100">
                <Sparkles size={16} />
              </div>
            </div>
            <h4 className="text-base font-black text-[#0C0D1E] tracking-tight">
              {metrics.net >= 0 ? "Positive Surplus Margin" : "Cashflow Deficit Warning"}
            </h4>
            <p className="text-xs text-slate-500 font-medium mt-2 leading-relaxed">
              {metrics.income > 0 
                ? `You generated ${formatAmount(metrics.income)} in revenue while maintaining ${formatAmount(metrics.expenses)} in operating expenses, for a net savings rate of ${metrics.savingsRate}%.`
                : "No primary income recorded for this period. Review your entries for any missing income."}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-violet-50 flex items-center gap-1.5 text-xs font-bold text-emerald-600">
            <CheckCircle2 size={14} />
            <span>{metrics.net >= 0 ? "Liquidity Score: Optimal" : "Attention Recommended"}</span>
          </div>
        </div>

        {/* Insight 2: Savings Efficiency */}
        <div className="glass-card p-6 border-violet-100 hover:border-violet-300 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#7C4AF4]">
                Capital Retention
              </span>
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#7C4AF4] flex items-center justify-center border border-purple-100">
                <ShieldCheck size={16} />
              </div>
            </div>
            <h4 className="text-base font-black text-[#0C0D1E] tracking-tight">
              {metrics.savingsRate >= 20 ? "Exceeds 20% Standard" : "Below Savings Benchmark"}
            </h4>
            <p className="text-xs text-slate-500 font-medium mt-2 leading-relaxed">
              {metrics.savingsRate >= 20
                ? `Your ${metrics.savingsRate}% capital retention rate surpasses standard personal finance guidelines (20%). Total retained balance this month is ${formatAmount(metrics.net)}.`
                : `Your retention rate of ${metrics.savingsRate}% is below the 20% rule of thumb. Prioritize trimming discretionary purchases to boost retained wealth.`}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-violet-50 flex items-center gap-1.5 text-xs font-bold text-indigo-600">
            <Info size={14} />
            <span>Benchmark: 20% Target</span>
          </div>
        </div>

        {/* Insight 3: Expenditure Concentration */}
        <div className="glass-card p-6 border-violet-100 hover:border-violet-300 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#7C4AF4]">
                Category Focus
              </span>
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#7C4AF4] flex items-center justify-center border border-purple-100">
                <Layers size={16} />
              </div>
            </div>
            <h4 className="text-base font-black text-[#0C0D1E] tracking-tight">
              {metrics.topCategory 
                ? `Heavy in ${metrics.topCategory.category}`
                : "No Outgoings Logged"}
            </h4>
            <p className="text-xs text-slate-500 font-medium mt-2 leading-relaxed">
              {metrics.topCategory
                ? `${metrics.topCategory.category} represents ${metrics.topCategory.percent}% (${formatAmount(metrics.topCategory.total)}) of your spending. Diversification across other categories is well within control.`
                : "Zero living expenses were recorded in this billing cycle. Pure income retention."}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-violet-50 flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <Calendar size={14} />
            <span>Daily Burn: {formatAmount(metrics.dailyAvg)}</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. VISUAL ANALYTICS SUITE (CHARTS) */}
      {/* ========================================================================= */}
      <div className="space-y-8">
        {/* Main 6-Month Income vs Expenses Trajectory */}
        <div className="glass-card p-6 md:p-8 border-violet-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-lg font-black text-[#0C0D1E] tracking-tight flex items-center gap-2">
                <BarChart3 size={18} className="text-[#7C4AF4]" />
                Income vs Expenses Trajectory
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Comparison of total capital generated against living outflows across the last 6 months.
              </p>
            </div>
            <span className="text-xs font-bold text-[#6733DE] bg-purple-50 border border-purple-100 px-3.5 py-1.5 rounded-full shrink-0">
              6-Month Rolling Window
            </span>
          </div>
          <MonthlyBarChart transactions={sixMonthsTransactions} monthDate={targetDate} />
        </div>

        {/* Dual Chart Grid: Breakdown & Daily Curve */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Categorical Donut */}
          <div className="glass-card p-6 md:p-8 border-violet-100 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-black text-[#0C0D1E] tracking-tight flex items-center gap-2">
                    <PieIcon size={18} className="text-[#7C4AF4]" />
                    Expense Category Breakdown
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Proportionate division of living costs.
                  </p>
                </div>
                <span className="text-xs font-bold text-[#6733DE] bg-purple-50 border border-purple-100 px-3 py-1 rounded-full">
                  {format(targetDate, "MMM yyyy")}
                </span>
              </div>
              <CategoryPieChart transactions={currentMonthTransactions} />
            </div>
          </div>

          {/* Daily Outflow Pattern */}
          <div className="glass-card p-6 md:p-8 border-violet-100 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-black text-[#0C0D1E] tracking-tight flex items-center gap-2">
                    <LineIcon size={18} className="text-[#7C4AF4]" />
                    Daily Spending Curve
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Outflow pace and spending spikes across days.
                  </p>
                </div>
                <span className="text-xs font-bold text-[#6733DE] bg-purple-50 border border-purple-100 px-3 py-1 rounded-full">
                  {format(targetDate, "MMM yyyy")}
                </span>
              </div>
              <SpendingLineChart transactions={currentMonthTransactions} monthDate={targetDate} />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. CATEGORICAL AUDIT BREAKDOWN TABLE */}
      {/* ========================================================================= */}
      <div className="glass-card overflow-hidden border-violet-100 shadow-sm">
        <div className="p-6 border-b border-violet-100 bg-[#FAF9FD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-[#0C0D1E] tracking-tight">
              Categorical Outgoing Audit
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Detailed breakdown of expenses, volume share, and frequency.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 bg-white border border-violet-100 px-3 py-1 rounded-full">
            {metrics.sortedCategories.length} Active Categories
          </span>
        </div>

        {metrics.sortedCategories.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[#F8F6FF] text-slate-500 border-b border-violet-100 text-[10px] font-black uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Total Outgoing</th>
                  <th className="px-6 py-4">Proportion Share</th>
                  <th className="px-6 py-4 text-center">Transactions</th>
                  <th className="px-6 py-4 text-right">Avg per Ticket</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-50">
                {metrics.sortedCategories.map((c) => {
                  const avg = c.count > 0 ? Math.round(c.total / c.count) : 0;
                  return (
                    <tr key={c.category} className="hover:bg-purple-50/40 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{CATEGORY_ICONS[c.category] || "📦"}</span>
                          <span className="font-extrabold text-[#0C0D1E] text-sm capitalize">
                            {c.category.toLowerCase()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-black text-[#0C0D1E]">
                        {formatAmount(c.total)}
                      </td>
                      <td className="px-6 py-4 w-1/3">
                        <div className="flex items-center gap-3">
                          <div className="w-32 bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div 
                              className="bg-[#7C4AF4] h-full rounded-full transition-all"
                              style={{ width: `${c.percent}%` }}
                            />
                          </div>
                          <span className="text-xs font-extrabold text-slate-600">
                            {c.percent}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C4AF4] border border-purple-100 text-xs font-extrabold">
                          {c.count} records
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-extrabold text-slate-700">
                        {formatAmount(avg)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-slate-400 text-xs font-semibold">
            No expense records documented for this billing period.
          </div>
        )}
      </div>

      {/* Hidden Printable PDF Statement Template */}
      <PDFReportTemplate 
        user={user} 
        targetDate={targetDate} 
        transactions={currentMonthTransactions} 
      />
    </div>
  );
}

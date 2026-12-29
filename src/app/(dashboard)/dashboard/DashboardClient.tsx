"use client";

import { isSavingsDeposit as isDeposit, isSavingsWithdrawal as isWithdrawal } from "@/lib/ledger";

import { useState } from "react";
import { Transaction, Type } from "@prisma/client";
import { format } from "date-fns";
import { TrendingUp, TrendingDown, Landmark, Plus, ArrowRight, ShieldCheck } from "lucide-react";
import { MonthlyBarChart } from "@/components/charts/MonthlyBarChart";
import { Modal } from "@/components/ui/Modal";
import { TransactionForm } from "@/components/forms/TransactionForm";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { Button } from "@/components/ui/Button";
import { WeeklyAllowanceTracker } from "@/components/dashboard/WeeklyAllowanceTracker";

const CATEGORY_ICONS: Record<string, string> = {
  FOOD: "🍔", TRANSPORT: "🚗", HOUSING: "🏠", HEALTH: "💊",
  EDUCATION: "📚", ENTERTAINMENT: "🎮", SHOPPING: "🛍", OTHER: "📦"
};

interface DashboardClientProps {
  stats: {
    totalIncome: number;
    totalExpenses: number;
    netBalance: number;
    savingsRate: number;
    walletBalance?: number;
    topCategory: string;
    monthlySavingsDeposits?: number;
    monthlySavingsWithdrawals?: number;
    totalSavings?: number;
  };
  recentTransactions: Transaction[];
  chartTransactions: Transaction[];
}

export function DashboardClient({ stats, recentTransactions, chartTransactions }: DashboardClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const router = useRouter();
  const { formatAmount } = useCurrency();

  const { savingsRate } = stats;

  const handleSuccess = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
    router.refresh();
  };

  const walletCash = stats.walletBalance ?? stats.netBalance;

  return (
    <div className="space-y-8">
      {/* Top Banner / Total Balance */}
      <div className="relative overflow-hidden rounded-[32px] bg-[#0C0D1E] p-8 md:p-10 text-white shadow-midnight border border-white/10">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#7C4AF4]/25 rounded-full blur-[100px] -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/15 rounded-full blur-[90px] -ml-20 -mb-20 pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#A78BFA] text-xs font-bold uppercase tracking-wider mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              This month’s wallet balance
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-3 text-white">
              {formatAmount(walletCash)}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-slate-400 text-xs font-semibold">
              <span className="text-slate-200">
                Net savings: {formatAmount(stats.netBalance)}
              </span>
              <span>•</span>
              <span className="text-[#A78BFA]">
                Vault Savings: {formatAmount(stats.totalSavings || 0)}
              </span>
              <span>•</span>
              <span className="text-emerald-400 flex items-center gap-1">
                <ShieldCheck size={14} /> Monthly overview
              </span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Button
              onClick={() => setIsModalOpen(true)}
              variant="primary"
              size="md"
              className="px-6 gap-2 text-sm font-bold shadow-lg shadow-purple-600/30"
            >
              <Plus size={18} strokeWidth={2.5} /> Add Record
            </Button>
            <Link href="/transactions">
              <Button
                variant="outline"
                size="md"
                className="px-6 text-sm font-bold bg-white/10 border-white/20 text-white hover:bg-white/20 w-full sm:w-auto"
              >
                All Transactions
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Budget & Savings Monitor */}
      <WeeklyAllowanceTracker 
        allTransactions={chartTransactions} 
        onRefresh={() => router.refresh()} 
        monthlyIncome={stats.totalIncome}
        monthlyExpenses={stats.totalExpenses}
        walletBalanceProp={walletCash}
        totalSavingsProp={stats.totalSavings}
      />

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Income */}
        <div className="glass-card p-6 border-violet-100 hover:border-violet-300 group">
          <div className="flex items-center gap-3.5 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-purple-50 text-[#7C4AF4] flex items-center justify-center border border-purple-100 group-hover:scale-105 transition-transform">
              <TrendingUp size={22} />
            </div>
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Total Money In</p>
              <h3 className="text-2xl font-black text-[#0C0D1E] tracking-tight">{formatAmount(stats.totalIncome)}</h3>
            </div>
          </div>
          <div className="w-full h-1.5 bg-violet-50 rounded-full overflow-hidden">
            <div className="h-full bg-[#7C4AF4] rounded-full" style={{ width: '100%' }} />
          </div>
        </div>

        {/* Total Expenses */}
        <div className="glass-card p-6 border-violet-100 hover:border-violet-300 group">
          <div className="flex items-center gap-3.5 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-100 group-hover:scale-105 transition-transform">
              <TrendingDown size={22} />
            </div>
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Total Money Out</p>
              <h3 className="text-2xl font-black text-[#0C0D1E] tracking-tight">{formatAmount(stats.totalExpenses)}</h3>
            </div>
          </div>
          <div className="w-full h-1.5 bg-rose-50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-rose-500 rounded-full" 
              style={{ width: `${Math.min(100, stats.totalIncome > 0 ? (stats.totalExpenses / stats.totalIncome) * 100 : 0)}%` }}
            />
          </div>
        </div>

        {/* Active Remaining Balance */}
        <div className="glass-card p-6 border-violet-100 hover:border-violet-300 group">
          <div className="flex items-center gap-3.5 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-[#0C0D1E] text-[#A78BFA] flex items-center justify-center border border-slate-800 group-hover:scale-105 transition-transform">
              <Landmark size={20} />
            </div>
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Active Balance</p>
              <h3 className="text-2xl font-black text-[#0C0D1E] tracking-tight">{formatAmount(walletCash)}</h3>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-1.5">
            <span>Savings rate</span>
            <span className="text-[#7C4AF4]">{savingsRate}%</span>
          </div>
          <div className="w-full h-1.5 bg-violet-50 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.max(0, Math.min(100, savingsRate))}%` }} />
          </div>
        </div>
      </div>

      {/* Charts + Recent transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 glass-card p-6 md:p-8 border-violet-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-xl font-extrabold text-[#0C0D1E] tracking-tight">Financial Overview</h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">6-month trend trajectory</p>
            </div>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-100 text-[11px] font-bold text-[#6733DE]">
                <span className="w-2 h-2 rounded-full bg-[#7C4AF4]" /> Inflow
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-100 text-[11px] font-bold text-rose-600">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Outflow
              </div>
            </div>
          </div>
          <div className="h-[290px] w-full min-w-0">
            <MonthlyBarChart transactions={chartTransactions} />
          </div>
        </div>

        <div className="lg:col-span-4 glass-card p-6 md:p-7 flex flex-col border-violet-100 justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-extrabold text-[#0C0D1E] tracking-tight">Recent Activity</h2>
              <Link
                href="/transactions"
                className="w-8 h-8 rounded-full bg-purple-50 text-[#7C4AF4] hover:bg-[#7C4AF4] hover:text-white transition-all flex items-center justify-center active:scale-95"
                title="View All Transactions"
              >
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="space-y-3">
              {recentTransactions.slice(0, 5).map((t) => {
                const isSavingsDeposit = isDeposit(t);
                const isSavingsWithdraw = isWithdrawal(t);
                
                return (
                  <div 
                    key={t.id} 
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-violet-100/70 hover:border-violet-300 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100/60 flex items-center justify-center text-lg shrink-0">
                        {isSavingsDeposit ? "🏦" : isSavingsWithdraw ? "↩️" : (CATEGORY_ICONS[t.category] || "📦")}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#0C0D1E] truncate">{t.title}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {format(new Date(t.date), "MMM d")} • {isSavingsDeposit || isSavingsWithdraw ? "Savings Vault" : t.category.toLowerCase()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 pl-3">
                      {isSavingsDeposit ? (
                        <div>
                          <p className="font-black text-sm text-[#7C4AF4]">{formatAmount(t.amount)}</p>
                          <span className="text-[9px] font-bold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded-full">Vault Saved</span>
                        </div>
                      ) : isSavingsWithdraw ? (
                        <div>
                          <p className="font-black text-sm text-emerald-600">+{formatAmount(t.amount)}</p>
                          <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">To Budget</span>
                        </div>
                      ) : (
                        <p className={cn(
                          "font-black text-sm",
                          t.type === Type.INCOME ? "text-[#7C4AF4]" : "text-[#0C0D1E]"
                        )}>
                          {t.type === Type.INCOME ? "+" : "-"}{formatAmount(t.amount)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
              
              {recentTransactions.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-2xl mb-2">
                    📉
                  </div>
                  <p className="text-slate-400 font-bold text-xs">No transactions recorded yet</p>
                </div>
              )}
            </div>
          </div>

          <Button
            onClick={() => setIsModalOpen(true)}
            variant="midnight"
            size="md"
            className="mt-6 w-full font-bold gap-2"
          >
            <Plus size={16} /> New Transaction
          </Button>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingTransaction(null); }}
        title={editingTransaction ? "Edit Transaction" : "New Transaction"}
      >
        <TransactionForm
          initialData={editingTransaction}
          onSuccess={handleSuccess}
          onCancel={() => { setIsModalOpen(false); setEditingTransaction(null); }}
        />
      </Modal>

      {/* Quick-Add Floating Action Button (FAB) for Instant Mobile Logging */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 z-40 md:hidden flex items-center justify-center w-14 h-14 rounded-full bg-[#7C4AF4] hover:bg-[#6837DE] active:scale-95 text-white shadow-2xl shadow-purple-600/50 transition-all border-2 border-white focus:outline-none"
        aria-label="Quick Add Transaction"
        title="Quick Add Transaction"
      >
        <Plus size={28} strokeWidth={2.8} />
      </button>
    </div>
  );
}

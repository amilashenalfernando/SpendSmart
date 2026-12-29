"use client";

import { useState, useMemo, useEffect } from "react";
import { 
  format, 
  startOfWeek, 
  endOfWeek, 
  addWeeks, 
  isThisWeek, 
  startOfMonth, 
  endOfMonth, 
  addMonths, 
  isThisMonth, 
  isWithinInterval 
} from "date-fns";
import { Transaction, Type } from "@prisma/client";
import { 
  ChevronLeft, 
  ChevronRight, 
  Landmark, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Settings2,
  PiggyBank
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import toast from "react-hot-toast";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { useRouter } from "next/navigation";

interface WeeklyAllowanceTrackerProps {
  allTransactions: Transaction[];
  onRefresh?: () => void;
  monthlyIncome?: number;
  monthlyExpenses?: number;
  walletBalanceProp?: number;
  totalSavingsProp?: number;
}

import { summarizeLedger } from "@/lib/ledger";

export function WeeklyAllowanceTracker({ 
  allTransactions, 
  onRefresh,
  monthlyIncome,
  monthlyExpenses,
  walletBalanceProp,
  totalSavingsProp
}: WeeklyAllowanceTrackerProps) {
  const router = useRouter();
  const { formatAmount } = useCurrency();

  // Period mode: "weekly" or "monthly"
  const [periodType, setPeriodType] = useState<"weekly" | "monthly">("weekly");

  // Budget preferences stored in localStorage (synced 1:4 ratio)
  // Defaults to 0 when user has not configured a custom budget or has no income
  const [customWeeklyBudget, setCustomWeeklyBudget] = useState<number | null>(null);
  const [customMonthlyBudget, setCustomMonthlyBudget] = useState<number | null>(null);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");

  // Offset: 0 = current period, -1 = previous period, etc.
  const [offset, setOffset] = useState<number>(0);

  // Deposit Leftover to Savings Modal state
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [depositAmountInput, setDepositAmountInput] = useState("");
  const [isDepositing, setIsDepositing] = useState(false);

  // Withdraw from Savings Modal state
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawAmountInput, setWithdrawAmountInput] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  // Load saved preferences from localStorage
  useEffect(() => {
    try {
      // If the account has 0 transactions, purge any stale test budgets from localStorage across all browsers
      if (allTransactions.length === 0) {
        localStorage.removeItem("spendsmart_weekly_budget");
        localStorage.removeItem("spendsmart_monthly_budget");
        setCustomWeeklyBudget(null);
        setCustomMonthlyBudget(null);
      } else {
        const savedWBudget = localStorage.getItem("spendsmart_weekly_budget");
        const savedMBudget = localStorage.getItem("spendsmart_monthly_budget");

        if (savedWBudget && Number(savedWBudget) > 0) {
          const wVal = Number(savedWBudget);
          setCustomWeeklyBudget(wVal);
          setCustomMonthlyBudget(wVal * 4);
        } else if (savedMBudget && Number(savedMBudget) > 0) {
          const mVal = Number(savedMBudget);
          setCustomMonthlyBudget(mVal);
          setCustomWeeklyBudget(Math.round(mVal / 4));
        }
      }

      const savedPeriod = localStorage.getItem("spendsmart_budget_period");
      if (savedPeriod === "weekly" || savedPeriod === "monthly") {
        setPeriodType(savedPeriod);
      }
    } catch {
      // ignore
    }
  }, [allTransactions.length]);

  const handlePeriodChange = (newPeriod: "weekly" | "monthly") => {
    setPeriodType(newPeriod);
    try {
      localStorage.setItem("spendsmart_budget_period", newPeriod);
    } catch {}
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(budgetInput);
    if (val >= 0) {
      if (val === 0) {
        setCustomWeeklyBudget(null);
        setCustomMonthlyBudget(null);
        try {
          localStorage.removeItem("spendsmart_weekly_budget");
          localStorage.removeItem("spendsmart_monthly_budget");
        } catch {}
        setIsEditingBudget(false);
        toast.success("Budget reset to match actual income.");
        return;
      }

      if (periodType === "weekly") {
        setCustomWeeklyBudget(val);
        setCustomMonthlyBudget(val * 4);
        try { 
          localStorage.setItem("spendsmart_weekly_budget", String(val)); 
          localStorage.setItem("spendsmart_monthly_budget", String(val * 4)); 
        } catch {}
      } else {
        setCustomMonthlyBudget(val);
        setCustomWeeklyBudget(Math.round(val / 4));
        try { 
          localStorage.setItem("spendsmart_monthly_budget", String(val)); 
          localStorage.setItem("spendsmart_weekly_budget", String(Math.round(val / 4))); 
        } catch {}
      }
      setIsEditingBudget(false);
      toast.success(`${periodType === "weekly" ? "Weekly" : "Monthly"} budget set to ${formatAmount(val)}!`);
    } else {
      toast.error("Please enter a valid amount");
    }
  };

  // Calculate current date range and navigation pill text with exact dates (Sunday week-start)
  const { periodStart, periodEnd, isCurrentPeriod, periodTitle, navButtonText } = useMemo(() => {
    const base = new Date();
    if (periodType === "weekly") {
      const targetDate = offset === 0 ? base : addWeeks(base, offset);
      const start = startOfWeek(targetDate, { weekStartsOn: 0 }); // Sunday start
      const end = endOfWeek(targetDate, { weekStartsOn: 0 }); // Saturday end
      const current = isThisWeek(targetDate, { weekStartsOn: 0 });
      const dateRangeStr = `${format(start, "MMM d")} – ${format(end, "MMM d")}`;
      const title = current ? "This Week" : offset === -1 ? "Last Week" : `${Math.abs(offset)}w Ago`;
      
      return {
        periodStart: start,
        periodEnd: end,
        isCurrentPeriod: current,
        periodLabel: dateRangeStr,
        periodTitle: title,
        navButtonText: `${title} (${dateRangeStr})`,
      };
    } else {
      const targetDate = offset === 0 ? base : addMonths(base, offset);
      const start = startOfMonth(targetDate);
      const end = endOfMonth(targetDate);
      const current = isThisMonth(targetDate);
      const monthStr = format(targetDate, "MMMM yyyy");
      const title = current ? "This Month" : offset === -1 ? "Last Month" : `${Math.abs(offset)}m Ago`;
      
      return {
        periodStart: start,
        periodEnd: end,
        isCurrentPeriod: current,
        periodLabel: monthStr,
        periodTitle: title,
        navButtonText: monthStr,
      };
    }
  }, [periodType, offset]);

  // Filter transactions within the selected period
  const periodTransactions = useMemo(() => {
    return allTransactions.filter((t) => {
      const d = new Date(t.date);
      return isWithinInterval(d, { start: periodStart, end: periodEnd });
    });
  }, [allTransactions, periodStart, periodEnd]);

  const { totalIncome: periodIncome, totalExpenses: periodExpenses, vaultSavings: netTransfers } =
    useMemo(() => summarizeLedger(periodTransactions), [periodTransactions]);

  // Unified Budget, Spending & Leftover calculations
  const { effectiveBudget, displaySpent, remainingBudget, isOverBudget, availableToSave } = useMemo(() => {
    // 1. Spending for active period
    const spent = periodType === "monthly"
      ? ((isCurrentPeriod && monthlyExpenses !== undefined) ? monthlyExpenses : periodExpenses)
      : periodExpenses;

    // 2. Budget limit:
    // If user explicitly configured custom budget in settings, use it.
    // Else if user has income logged, default budget to income (or income / 4 for week).
    // Else if user has no income and no custom budget, budget is 0 (pristine/clean state).
    let budget = 0;
    if (periodType === "monthly") {
      if (customMonthlyBudget !== null && customMonthlyBudget > 0) {
        budget = customMonthlyBudget;
      } else if (isCurrentPeriod && monthlyIncome && monthlyIncome > 0) {
        budget = monthlyIncome;
      } else if (periodIncome > 0) {
        budget = periodIncome;
      }
    } else {
      if (customWeeklyBudget !== null && customWeeklyBudget > 0) {
        budget = customWeeklyBudget;
      } else if (periodIncome > 0) {
        budget = periodIncome;
      } else if (monthlyIncome && monthlyIncome > 0) {
        budget = Math.round(monthlyIncome / 4);
      }
    }

    // 3. Remaining budget: budget minus living expenses minus money deposited to savings
    const remaining = budget - spent - netTransfers;
    const over = remaining < 0;

    // 4. Real liquid money physically available in wallet
    const currentWalletCash = walletBalanceProp !== undefined 
      ? walletBalanceProp 
      : Math.max(0, (monthlyIncome || periodIncome) - periodExpenses - netTransfers);

    // Recommended leftover or available to save
    const canSave = Math.max(0, Math.min(remaining, currentWalletCash));

    return {
      effectiveBudget: budget,
      displaySpent: spent,
      remainingBudget: remaining,
      isOverBudget: over,
      availableToSave: canSave,
    };
  }, [
    periodType, 
    isCurrentPeriod, 
    monthlyIncome, 
    monthlyExpenses, 
    walletBalanceProp,
    periodIncome, 
    periodExpenses, 
    netTransfers, 
    customMonthlyBudget, 
    customWeeklyBudget
  ]);

  const percentSpent = effectiveBudget > 0 
    ? Math.round((displaySpent / effectiveBudget) * 100) 
    : 0;

  // Single Unified "My Savings" balance
  const totalSavings = useMemo(() => totalSavingsProp ?? summarizeLedger(allTransactions).vaultSavings,
    [allTransactions, totalSavingsProp]);
  const maxDepositable = Math.max(0, walletBalanceProp ?? availableToSave);

  // Open Deposit Modal
  const handleOpenDepositModal = () => {
    if (maxDepositable <= 0) {
      toast.error("Your wallet has no available balance to deposit. Add income or allowance first!");
      return;
    }
    const defaultSuggest = availableToSave > 0 ? availableToSave : maxDepositable;
    setDepositAmountInput(defaultSuggest.toFixed(2));
    setIsDepositModalOpen(true);
  };

  // Execute Deposit to Savings
  const handleExecuteDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(depositAmountInput);
    if (!amount || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (amount > maxDepositable) {
      toast.error(`Amount exceeds available wallet cash of ${formatAmount(maxDepositable)}`);
      return;
    }

    setIsDepositing(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Deposit to My Savings",
          amount,
          date: new Date().toISOString(),
          type: Type.EXPENSE,
          category: "OTHER",
          note: `[SAVINGS_DEPOSIT] Leftover money saved from ${periodTitle}`,
        }),
      });

      if (!res.ok) {
        let msg = "Failed to save deposit";
        try {
          const errData = await res.json();
          if (errData?.message) msg = errData.message;
        } catch {}
        throw new Error(msg);
      }

      toast.success(`Successfully added ${formatAmount(amount)} to My Savings!`);
      setIsDepositModalOpen(false);
      if (onRefresh) onRefresh();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add money to savings");
    } finally {
      setIsDepositing(false);
    }
  };

  // Execute Withdrawal from Savings
  const handleExecuteWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(withdrawAmountInput);
    if (!amount || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (amount > totalSavings) {
      toast.error(`Amount exceeds available savings balance of ${formatAmount(totalSavings)}`);
      return;
    }

    setIsWithdrawing(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Withdrawal from My Savings",
          amount,
          date: new Date().toISOString(),
          type: Type.INCOME,
          category: "OTHER",
          note: `[SAVINGS_WITHDRAW] Withdrawn from savings back into spending budget`,
        }),
      });

      if (!res.ok) {
        let msg = "Failed to withdraw";
        try {
          const errData = await res.json();
          if (errData?.message) msg = errData.message;
        } catch {}
        throw new Error(msg);
      }

      toast.success(`Withdrawn ${formatAmount(amount)} from savings vault!`);
      setIsWithdrawModalOpen(false);
      if (onRefresh) onRefresh();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to withdraw from savings");
    } finally {
      setIsWithdrawing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Split: Budget & Spending Tracker + Single My Savings Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Ultra-Clean Budget & Spending Card (8 cols) */}
        <div className="lg:col-span-8 glass-card p-6 md:p-8 border-violet-100 bg-white shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div>
            {/* Header: Title + Weekly/Monthly Switcher + Compact Navigator */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-violet-50">
              <div className="flex items-center gap-3">
                <h2 className="text-xl md:text-2xl font-black text-[#0C0D1E] tracking-tight">
                  {periodType === "weekly" ? "Weekly Spending" : "Monthly Spending"}
                </h2>

                {/* Clean Toggle Pill */}
                <div className="flex bg-violet-100/70 p-0.5 rounded-full border border-violet-200/60 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handlePeriodChange("weekly")}
                    className={`px-3 py-1 rounded-full transition-all ${
                      periodType === "weekly"
                        ? "bg-white text-[#7C4AF4] shadow-xs font-black"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Weekly
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePeriodChange("monthly")}
                    className={`px-3 py-1 rounded-full transition-all ${
                      periodType === "monthly"
                        ? "bg-white text-[#7C4AF4] shadow-xs font-black"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Monthly
                  </button>
                </div>
              </div>

              {/* Navigator with time period and dates integrated cleanly */}
              <div className="flex items-center gap-1.5 bg-purple-50/80 p-1 rounded-full border border-purple-100 shadow-2xs self-stretch sm:self-auto justify-between sm:justify-start">
                <button
                  onClick={() => setOffset((o) => o - 1)}
                  className="p-1.5 rounded-full hover:bg-white text-slate-600 hover:text-[#7C4AF4] transition-colors"
                  title={`Previous ${periodType === "weekly" ? "Week" : "Month"}`}
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-xs font-extrabold px-3 text-[#0C0D1E] whitespace-nowrap">
                  {navButtonText}
                </span>
                <button
                  onClick={() => setOffset((o) => Math.min(0, o + 1))}
                  disabled={offset === 0}
                  className={`p-1.5 rounded-full transition-colors ${
                    offset === 0 
                      ? "opacity-25 cursor-not-allowed text-slate-400" 
                      : "hover:bg-white text-slate-600 hover:text-[#7C4AF4]"
                  }`}
                  title={`Next ${periodType === "weekly" ? "Week" : "Month"}`}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* 3 Clean Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {/* Allowance / Budget */}
              <div className="p-4 rounded-2xl bg-[#FAF9FD] border border-violet-100 shadow-2xs">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    {periodType === "weekly" ? "Weekly Allowance" : "Monthly Allowance"}
                  </span>
                  <button
                    onClick={() => {
                      setBudgetInput(effectiveBudget > 0 ? String(effectiveBudget) : "");
                      setIsEditingBudget(!isEditingBudget);
                    }}
                    className="text-slate-400 hover:text-[#7C4AF4] transition-colors p-1 rounded-lg hover:bg-violet-100/50"
                    title="Change budget target"
                  >
                    <Settings2 size={13} />
                  </button>
                </div>
                {isEditingBudget ? (
                  <form onSubmit={handleSaveBudget} className="flex gap-1.5 items-center mt-1">
                    <span className="text-xs">LKR</span>
                    <input
                      aria-label="Budget in LKR"
                      type="number"
                      value={budgetInput}
                      onChange={(e) => setBudgetInput(e.target.value)}
                      placeholder="0"
                      className="w-24 text-xs font-bold p-1 border rounded-lg border-violet-300 focus:outline-none focus:ring-1 focus:ring-purple-400"
                      autoFocus
                    />
                    <button type="submit" className="text-xs font-bold px-2 py-1 bg-[#7C4AF4] text-white rounded-lg">Save</button>
                  </form>
                ) : (
                  <p className="text-2xl font-black text-[#0C0D1E] tracking-tight">{formatAmount(effectiveBudget)}</p>
                )}
                <p className="text-[11px] text-slate-400 font-medium mt-1">
                  {effectiveBudget > 0 ? "Planned spending limit" : "Set budget or log income"}
                </p>
              </div>

              {/* Spent */}
              <div className="p-4 rounded-2xl bg-[#FAF9FD] border border-violet-100 shadow-2xs">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1.5">
                  {periodType === "weekly" ? "Spent This Week" : "Spent This Month"}
                </span>
                <p className="text-2xl font-black text-rose-600 tracking-tight">{formatAmount(displaySpent)}</p>
                <p className="text-[11px] text-slate-400 font-medium mt-1">
                  {periodType === "weekly" 
                    ? `Month Outflow: ${formatAmount(monthlyExpenses || 0)}` 
                    : `Weekly Avg: ~${formatAmount(Math.round((monthlyExpenses || 0) / 4))}`}
                </p>
              </div>

              {/* Leftover / Remaining */}
              <div className={`p-4 rounded-2xl border shadow-2xs flex flex-col justify-between transition-all ${
                isOverBudget ? "bg-rose-50/50 border-rose-200" : "bg-emerald-50/50 border-emerald-200"
              }`}>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">
                    {isOverBudget ? "Budget deficit" : "Remaining budget"}
                  </span>
                  <p className={`text-2xl font-black tracking-tight ${isOverBudget ? "text-rose-700" : "text-emerald-700"}`}>
                    {formatAmount(remainingBudget)}
                  </p>
                </div>
                {availableToSave > 0 && (
                  <button
                    onClick={handleOpenDepositModal}
                    className="mt-2 text-xs font-bold text-white bg-[#0C0D1E] hover:bg-[#7C4AF4] active:scale-95 transition-all px-3 py-1.5 rounded-xl shadow-xs inline-flex items-center justify-center gap-1.5 w-full"
                  >
                    <PiggyBank size={14} /> Add to My Savings
                  </button>
                )}
              </div>
            </div>

            {/* Clean Modern Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                <span>Budget Consumption</span>
                <span className={percentSpent > 85 ? "text-rose-600 font-black" : "text-[#7C4AF4] font-black"}>
                  {formatAmount(displaySpent)} of {formatAmount(effectiveBudget)} ({percentSpent}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-violet-100/70 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    percentSpent > 85 ? "bg-rose-500" : percentSpent > 65 ? "bg-amber-500" : "bg-[#7C4AF4]"
                  }`}
                  style={{ width: `${Math.min(100, percentSpent)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Single Unified "My Savings" Card (4 cols) */}
        <div className="lg:col-span-4 rounded-3xl bg-[#0C0D1E] p-7 text-white shadow-midnight border border-white/10 flex flex-col justify-between relative overflow-hidden">
          {/* Ambient Purple Glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#7C4AF4]/30 rounded-full blur-[70px] pointer-events-none -mr-10 -mt-10" />

          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#A78BFA] text-xs font-bold uppercase tracking-wider">
                <Landmark size={13} />
                My Savings
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Accumulated Savings</p>
              <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                {formatAmount(totalSavings)}
              </h3>
              <p className="text-xs text-slate-300 font-medium mt-1">
                Saved from previous periods&apos; leftover money.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-6 mt-6 border-t border-white/10 flex flex-col gap-2.5">
            <Button
              onClick={handleOpenDepositModal}
              variant="primary"
              size="md"
              className="w-full gap-2 text-xs font-bold shadow-lg shadow-purple-600/30"
            >
              <ArrowDownLeft size={16} /> + Move to Savings
            </Button>

            {totalSavings > 0 ? (
              <Button
                onClick={() => {
                  setWithdrawAmountInput("");
                  setIsWithdrawModalOpen(true);
                }}
                variant="outline"
                size="sm"
                className="w-full gap-2 text-xs font-bold bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <ArrowUpRight size={14} /> ↩ Withdraw from Savings
              </Button>
            ) : (
              <p className="text-[11px] text-slate-400 text-center py-1">
                Savings vault empty. Deposit money to start building savings.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Add Money to Savings */}
      <Modal
        isOpen={isDepositModalOpen}
        onClose={() => setIsDepositModalOpen(false)}
        title="Deposit Money to Savings"
      >
        <form onSubmit={handleExecuteDeposit} className="space-y-5">
          <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200/80">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#7C4AF4] block mb-1">
                  Spendable Wallet Cash
                </span>
                <p className="text-2xl font-black text-[#0C0D1E]">{formatAmount(maxDepositable)}</p>
              </div>
              {availableToSave > 0 && (
                <div className="text-right">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 block mb-1">
                    Suggested Leftover
                  </span>
                  <span className="text-sm font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                    {formatAmount(availableToSave)}
                  </span>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-600 mt-2">
              Funds will be moved from your active wallet into your secure Savings Vault.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label htmlFor="budget-Deposit" className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Amount to Deposit (LKR)
              </label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setDepositAmountInput((maxDepositable * 0.5).toFixed(2))}
                  className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 text-[#7C4AF4] hover:bg-[#7C4AF4] hover:text-white"
                >
                  50%
                </button>
                <button
                  type="button"
                  onClick={() => setDepositAmountInput(maxDepositable.toFixed(2))}
                  className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 text-[#7C4AF4] hover:bg-[#7C4AF4] hover:text-white"
                >
                  All (100%)
                </button>
              </div>
            </div>
            <Input
              id="budget-Deposit"
              name="amount"
              type="number"
              min="0.01"
              max={maxDepositable}
              step="0.01"
              required
              value={depositAmountInput}
              onChange={(e) => setDepositAmountInput(e.target.value)}
              placeholder="Enter amount to save"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsDepositModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="midnight" size="md" isLoading={isDepositing} className="font-bold">
              Confirm & Move to Savings
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Withdraw from Savings */}
      <Modal
        isOpen={isWithdrawModalOpen}
        onClose={() => setIsWithdrawModalOpen(false)}
        title="Withdraw from My Savings"
      >
        <form onSubmit={handleExecuteWithdrawal} className="space-y-5">
          <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200/80">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#7C4AF4] block mb-1">
              Current Total Savings
            </span>
            <p className="text-2xl font-black text-[#0C0D1E]">{formatAmount(totalSavings)}</p>
            <p className="text-xs text-slate-600 mt-1">
              Funds will be returned to your active spending budget.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="budget-Withdraw" className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
              Amount to Withdraw (LKR)
            </label>
            <Input
              id="budget-Withdraw"
              name="amount"
              type="number"
              min="0.01"
              max={totalSavings}
              step="0.01"
              required
              value={withdrawAmountInput}
              onChange={(e) => setWithdrawAmountInput(e.target.value)}
              placeholder="Enter amount to withdraw"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsWithdrawModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="midnight" size="md" isLoading={isWithdrawing} className="font-bold">
              Confirm Withdrawal
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

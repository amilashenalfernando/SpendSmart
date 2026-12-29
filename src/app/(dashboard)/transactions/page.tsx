"use client";

import { flushSync } from "react-dom";
import { isSavingsDeposit, isSavingsWithdrawal } from "@/lib/ledger";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { format } from "date-fns";
import { 
  Search, 
  Plus, 
  Trash2, 
  Edit2, 
  TrendingUp, 
  TrendingDown, 
  LayoutGrid, 
  Table as TableIcon,
  X,
  Calendar,
  Layers,
  Landmark,
} from "lucide-react";
import { Transaction, Type, Category } from "@prisma/client";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TransactionForm } from "@/components/forms/TransactionForm";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { useSession } from "next-auth/react";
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

const selectCls = "h-10 rounded-xl border border-violet-100 bg-white text-xs font-bold px-3 focus:outline-none focus:ring-2 focus:ring-purple-400/40 text-slate-700 shadow-sm transition-all";

export default function TransactionsPage() {
  const { data: session } = useSession();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netBalance: 0,
    walletBalance: 0,
    vaultSavings: 0,
    totalCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Filters & State
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState<string>("");
  const [type, setType] = useState<string>("");
  const [month, setMonth] = useState<string>("");
  const [sortBy, setSortBy] = useState<"date_desc" | "date_asc" | "amount_desc" | "amount_asc">("date_desc");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { formatAmount } = useCurrency();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const filters = useMemo(() => new URLSearchParams({
    search: debouncedSearch, category, type, month, sort: sortBy,
  }).toString(), [debouncedSearch, category, type, month, sortBy]);
  const request = useRef<AbortController>();
  const fetchTransactions = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/transactions?${filters}&page=${page}&limit=15`, { signal: controller.signal });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (controller.signal.aborted) return;
      setTransactions(data.transactions);
      setSummary(data.summary);
      setTotalPages(data.pagination.totalPages);
      if (page > data.pagination.totalPages) setPage(data.pagination.totalPages);
    } catch {
      if (!controller.signal.aborted) toast.error("Failed to load transactions");
    } finally {
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchTransactions();
    return () => request.current?.abort();
  }, [fetchTransactions]);

  const [statement, setStatement] = useState<Transaction[]>([]);
  const prepareStatement = async () => {
    const res = await fetch(`/api/transactions?${filters}&export=all`, { cache: "no-store" });
    if (!res.ok) throw new Error("Could not load the complete statement.");
    const data = await res.json();
    if (!data.transactions.length) throw new Error("No matching transactions to export.");
    flushSync(() => setStatement(data.transactions));
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this transaction record?")) return;
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Transaction removed from ledger");
        fetchTransactions();
      } else {
        let msg = "Failed to delete transaction";
        try {
          const errData = await res.json();
          if (errData?.message) msg = errData.message;
        } catch {}
        toast.error(msg);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "An error occurred");
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("");
    setType("");
    setMonth("");
    setSortBy("date_desc");
    setPage(1);
  };

  const isFiltered = Boolean(debouncedSearch || category || type || month);

  return (
    <div className="p-6 md:p-10 max-w-[1500px] mx-auto w-full min-h-screen bg-[#FAF9FD]">
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & QUICK ACTIONS */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C4AF4] text-[11px] font-bold uppercase tracking-wider mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Ledger
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-[#0C0D1E] tracking-tight">
            Transactions
          </h1>
          <p className="text-slate-500 text-xs md:text-sm font-medium">
            Review your cashflow entries, living expenses, and savings allocations.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <DownloadReportButton
            reportName={`SpendSmart_Ledger_${format(new Date(), "yyyyMMdd")}`}
            targetId="transactions-pdf-template"
            buttonText="Export Statement"
            prepare={prepareStatement}
            onFinish={() => setStatement([])}
            disabled={isLoading || search !== debouncedSearch}
            variant="outline"
            className="h-9 text-xs shadow-sm bg-white hover:bg-[#F5F3FF] border-[#E2E8F0] text-[#0C0D1E] font-bold"
          />

          <Button 
            variant="midnight" 
            size="sm" 
            onClick={() => { setEditingTransaction(null); setIsModalOpen(true); }} 
            className="h-9 gap-1.5 text-xs font-black px-4 shadow-sm"
          >
            <Plus size={15} strokeWidth={2.5} /> Add Record
          </Button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. COMPACT, REFINED 4-METRIC SUMMARY STRIP */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        {/* Money In */}
        <div className="glass-card p-4 border-violet-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Inflow</span>
            <div className="text-xl font-black text-emerald-600 mt-0.5">
              +{formatAmount(summary.totalIncome)}
            </div>
            <span className="text-[10px] text-slate-400 font-semibold">All-time income</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
            <TrendingUp size={18} />
          </div>
        </div>

        {/* Money Out */}
        <div className="glass-card p-4 border-violet-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Outflow</span>
            <div className="text-xl font-black text-rose-600 mt-0.5">
              -{formatAmount(summary.totalExpenses)}
            </div>
            <span className="text-[10px] text-slate-400 font-semibold">All-time living expenses</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-100 shrink-0">
            <TrendingDown size={18} />
          </div>
        </div>

        {/* Active Balance */}
        <div className="glass-card p-4 border-violet-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Available Balance</span>
            <div className="text-xl font-black text-[#7C4AF4] mt-0.5">
              {formatAmount(summary.walletBalance)}
            </div>
            <span className="text-[10px] text-slate-400 font-semibold">Across all transactions</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-purple-50 text-[#7C4AF4] flex items-center justify-center border border-purple-100 shrink-0">
            <Landmark size={18} />
          </div>
        </div>

        {/* Vault Savings */}
        <div className="rounded-2xl bg-[#0C0D1E] p-4 text-white shadow-midnight border border-white/10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#A78BFA]">Vault Savings</span>
            </div>
            <div className="text-xl font-black mt-0.5 text-white">
              {formatAmount(summary.vaultSavings)}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Accumulated in vault</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-white/10 text-[#A78BFA] flex items-center justify-center border border-white/10 shrink-0">
            <Layers size={18} />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. UNIFIED SINGLE-ROW SEARCH & FILTER TOOLBAR */}
      {/* ========================================================================= */}
      <div className="glass-card p-3 mb-6 border-violet-100 flex flex-col md:flex-row items-center justify-between gap-3 shadow-sm">
        
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search size={15} className="absolute inset-y-0 left-3.5 my-auto text-[#A78BFA] pointer-events-none" />
          <input aria-label="Search transactions"
            type="text"
            className="w-full h-10 pl-9 pr-8 rounded-xl border border-violet-100 bg-white/95 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400/40 font-medium"
            placeholder="Search by title, merchant, or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute inset-y-0 right-2.5 my-auto text-slate-400 hover:text-slate-600"
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filters & View Switcher */}
        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
          {/* Flow Type */}
          <select aria-label="Transaction type"
            className={selectCls} 
            value={type} 
            onChange={(e) => { setType(e.target.value); setPage(1); }}
          >
            <option value="">All Flow Types</option>
            <option value={Type.INCOME}>Inflow (Income &amp; Allowance)</option>
            <option value={Type.EXPENSE}>Outflow (Living Expenses)</option>
            <option value="SAVINGS">🏦 Savings Vault Transfers</option>
          </select>

          {/* Category */}
          <select aria-label="Category"
            className={selectCls} 
            value={category} 
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          >
            <option value="">All Categories</option>
            {Object.keys(Category).map(c => (
              <option key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</option>
            ))}
          </select>

          {/* Month Picker */}
          <input aria-label="Month"
            type="month"
            className={selectCls}
            value={month}
            onChange={(e) => { setMonth(e.target.value); setPage(1); }}
            title="Filter by Month"
          />

          {/* Sort */}
          <select aria-label="Sort transactions"
            className={selectCls} 
            value={sortBy} 
            onChange={e => { setSortBy(e.target.value as typeof sortBy); setPage(1); }}
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="amount_desc">Highest Amount</option>
            <option value="amount_asc">Lowest Amount</option>
          </select>

          {/* Reset Filters */}
          {isFiltered && (
            <button
              onClick={handleClearFilters}
              className="h-10 px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold flex items-center gap-1 transition-all"
              title="Clear all filters"
            >
              <X size={13} /> Reset
            </button>
          )}

          {/* View Switcher */}
          <div className="bg-slate-100 p-0.5 rounded-xl border border-slate-200/60 flex items-center ml-auto md:ml-1">
            <button
              onClick={() => setViewMode("table")}
              className={cn(
                "p-2 rounded-lg text-xs transition-all",
                viewMode === "table" 
                  ? "bg-white text-[#0C0D1E] shadow-sm font-bold" 
                  : "text-slate-500 hover:text-slate-800"
              )}
              title="Table View"
            >
              <TableIcon size={14} />
            </button>
            <button
              onClick={() => setViewMode("cards")}
              className={cn(
                "p-2 rounded-lg text-xs transition-all",
                viewMode === "cards" 
                  ? "bg-white text-[#0C0D1E] shadow-sm font-bold" 
                  : "text-slate-500 hover:text-slate-800"
              )}
              title="Cards View"
            >
              <LayoutGrid size={14} />
            </button>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 4. MAIN TRANSACTIONS CONTENT: TABLE OR CARDS */}
      {/* ========================================================================= */}
      {isLoading ? (
        <div className="glass-card p-10 border-violet-100 text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-3 border-violet-100 border-t-[#7C4AF4] animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-500">Loading transactions...</p>
        </div>
      ) : transactions.length === 0 ? (
        /* Clean Empty State */
        <div className="glass-card p-12 border-violet-100 text-center">
          <div className="w-16 h-16 rounded-2xl bg-purple-50 border border-purple-100 text-2xl flex items-center justify-center mx-auto mb-3 shadow-sm">
            🔍
          </div>
          <h3 className="text-lg font-black text-[#0C0D1E] tracking-tight">No Transactions Found</h3>
          <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto font-medium">
            {isFiltered 
              ? "No entries match your search criteria. Try clearing filters to see all records." 
              : "Your transactions ledger is currently empty. Start logging your income or expenses."}
          </p>
          <div className="mt-5 flex items-center justify-center gap-2.5">
            {isFiltered && (
              <Button variant="outline" size="sm" onClick={handleClearFilters} className="text-xs font-bold">
                Clear Filters
              </Button>
            )}
            <Button 
              variant="midnight" 
              size="sm" 
              onClick={() => { setEditingTransaction(null); setIsModalOpen(true); }} 
              className="gap-1.5 text-xs font-bold"
            >
              <Plus size={14} /> Add Transaction
            </Button>
          </div>
        </div>
      ) : viewMode === "table" ? (
        /* TABLE VIEW */
        <div className="glass-card overflow-hidden border-violet-100 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[#F8F6FF] text-slate-500 border-b border-violet-100 text-[10px] font-black uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Title &amp; Note</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5 text-center">Flow Type</th>
                  <th className="px-6 py-3.5 text-right">Amount</th>
                  <th className="px-6 py-3.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-50">
                {transactions.map((t) => {
                  const isDeposit = isSavingsDeposit(t);
                  const isWithdraw = isSavingsWithdrawal(t);
                  const isIncome = t.type === Type.INCOME && !isWithdraw;

                  return (
                    <tr key={t.id} className="hover:bg-purple-50/40 transition-colors group">
                      {/* Date */}
                      <td className="px-6 py-3.5">
                        <div className="text-xs font-bold text-[#0C0D1E]">
                          {format(new Date(t.date), "dd MMM yyyy")}
                        </div>
                        <div className="text-[10px] text-slate-400 font-semibold">
                          {format(new Date(t.date), "EEEE")}
                        </div>
                      </td>

                      {/* Title & Notes */}
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-purple-50 text-base flex items-center justify-center shrink-0 border border-purple-100/60 shadow-xs">
                            {isDeposit ? "🏦" : isWithdraw ? "↩️" : (CATEGORY_ICONS[t.category] || "📦")}
                          </div>
                          <div>
                            <div className="font-bold text-[#0C0D1E] text-xs md:text-sm">
                              {t.title}
                            </div>
                            {t.note && (
                              <div className="text-[11px] font-medium text-slate-400 max-w-xs truncate">
                                {t.note}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-3.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#FAF9FD] border border-violet-100 text-slate-700 text-xs font-semibold capitalize">
                          <span>{isDeposit || isWithdraw ? "🏦" : (CATEGORY_ICONS[t.category] || "📦")}</span>
                          <span>{isDeposit || isWithdraw ? "Savings Vault" : t.category.toLowerCase()}</span>
                        </span>
                      </td>

                      {/* Flow Type */}
                      <td className="px-6 py-3.5 text-center">
                        {isDeposit ? (
                          <span className="inline-block text-[10px] font-black uppercase tracking-wider text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md">
                            Vault Deposit
                          </span>
                        ) : isWithdraw ? (
                          <span className="inline-block text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                            Vault Withdrawal
                          </span>
                        ) : isIncome ? (
                          <span className="inline-block text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                            Inflow
                          </span>
                        ) : (
                          <span className="inline-block text-[10px] font-black uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                            Outflow
                          </span>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="px-6 py-3.5 text-right">
                        <div className={cn(
                          "text-sm font-black tracking-tight",
                          isDeposit 
                            ? "text-[#7C4AF4]" 
                            : isIncome || isWithdraw 
                            ? "text-emerald-600" 
                            : "text-[#0C0D1E]"
                        )}>
                          {isDeposit 
                            ? formatAmount(t.amount)
                            : isIncome || isWithdraw
                            ? `+${formatAmount(t.amount)}`
                            : `-${formatAmount(t.amount)}`}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => { setEditingTransaction(t); setIsModalOpen(true); }}
                            className="text-slate-400 hover:text-[#7C4AF4] p-1.5 rounded-lg hover:bg-purple-50 transition-all active:scale-90"
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(t.id)}
                            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-all active:scale-90"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer Bar */}
          <div className="p-3.5 border-t border-violet-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FAF9FD]">
            <div className="text-xs font-bold text-slate-500">
              Showing <span className="text-[#0C0D1E] font-extrabold">{transactions.length}</span> of {summary.totalCount} entries
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  disabled={page === 1} 
                  onClick={() => setPage(p => Math.max(1, p - 1))} 
                  className="text-xs font-bold h-8 px-3"
                >
                  Previous
                </Button>
                <span className="text-xs font-extrabold text-[#7C4AF4] px-1">
                  Page {page} of {totalPages}
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  disabled={page === totalPages} 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
                  className="text-xs font-bold h-8 px-3"
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* CARDS VIEW */
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {transactions.map((t) => {
              const isDeposit = isSavingsDeposit(t);
              const isWithdraw = isSavingsWithdrawal(t);
              const isIncome = t.type === Type.INCOME && !isWithdraw;

              return (
                <div 
                  key={t.id} 
                  className="glass-card p-5 border-violet-100 hover:border-violet-300 transition-all flex flex-col justify-between group shadow-sm"
                >
                  <div>
                    {/* Header: Icon, Category & Actions */}
                    <div className="flex items-start justify-between gap-2.5 mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 text-xl flex items-center justify-center border border-purple-100 shadow-xs shrink-0">
                          {isDeposit ? "🏦" : isWithdraw ? "↩️" : (CATEGORY_ICONS[t.category] || "📦")}
                        </div>
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            {isDeposit || isWithdraw ? "Savings Vault" : t.category}
                          </span>
                          <h4 className="text-sm font-black text-[#0C0D1E] tracking-tight line-clamp-1">
                            {t.title}
                          </h4>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => { setEditingTransaction(t); setIsModalOpen(true); }}
                          className="p-1 text-slate-400 hover:text-[#7C4AF4] rounded hover:bg-purple-50"
                          title="Edit"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded hover:bg-rose-50"
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Note if available */}
                    {t.note && (
                      <div className="bg-slate-50 border border-slate-100 rounded-lg p-2 mb-3 text-xs text-slate-600 font-medium">
                        {t.note}
                      </div>
                    )}
                  </div>

                  {/* Footer: Date & Amount */}
                  <div className="pt-3 border-t border-violet-50 flex items-end justify-between">
                    <div>
                      <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
                        <Calendar size={12} />
                        {format(new Date(t.date), "dd MMM yyyy")}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={cn(
                        "text-base font-black tracking-tight",
                        isDeposit 
                          ? "text-[#7C4AF4]" 
                          : isIncome || isWithdraw 
                          ? "text-emerald-600" 
                          : "text-[#0C0D1E]"
                      )}>
                        {isDeposit 
                          ? formatAmount(t.amount)
                          : isIncome || isWithdraw
                          ? `+${formatAmount(t.amount)}`
                          : `-${formatAmount(t.amount)}`}
                      </div>
                      <span className={cn(
                        "text-[9px] font-black uppercase px-1.5 py-0.5 rounded inline-block mt-0.5",
                        isDeposit
                          ? "bg-purple-50 text-purple-700"
                          : isIncome || isWithdraw
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      )}>
                        {isDeposit ? "Vault" : isIncome ? "Inflow" : "Outflow"}
                      </span>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

          {/* Cards Pagination Footer */}
          {totalPages > 1 && (
            <div className="glass-card p-3 border-violet-100 flex items-center justify-between">
              <Button 
                variant="outline" 
                size="sm" 
                disabled={page === 1} 
                onClick={() => setPage(p => Math.max(1, p - 1))} 
                className="text-xs font-bold h-8"
              >
                Previous
              </Button>
              <span className="text-xs font-extrabold text-[#7C4AF4]">
                Page {page} of {totalPages}
              </span>
              <Button 
                variant="outline" 
                size="sm" 
                disabled={page === totalPages} 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
                className="text-xs font-bold h-8"
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Modal for Add / Edit */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingTransaction(null); }}
        title={editingTransaction ? "Edit Transaction Record" : "Log New Transaction"}
      >
        <TransactionForm
          initialData={editingTransaction}
          onSuccess={() => { setIsModalOpen(false); setEditingTransaction(null); fetchTransactions(); }}
          onCancel={() => { setIsModalOpen(false); setEditingTransaction(null); }}
        />
      </Modal>

      {/* Hidden Printable PDF Statement Template */}
      <PDFReportTemplate
        user={session?.user || { name: "Account Holder", email: "" }}
        transactions={statement}
        periodLabel={month ? format(new Date(`${month}-01`), "MMMM yyyy") : undefined}
        targetId="transactions-pdf-template"
      />
    </div>
  );
}

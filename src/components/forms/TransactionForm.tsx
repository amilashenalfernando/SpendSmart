"use client";

import { isSavingsTransfer, isSavingsWithdrawal } from "@/lib/ledger";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import toast from "react-hot-toast";
import { Type, Category, Transaction } from "@prisma/client";
import { cn } from "@/lib/utils";

interface TransactionFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  initialData?: Transaction | null;
}

const CATEGORIES = [
  { value: Category.FOOD, label: "Food & Dining", icon: "🍔" },
  { value: Category.TRANSPORT, label: "Transport & Travel", icon: "🚗" },
  { value: Category.HOUSING, label: "Housing & Rent", icon: "🏠" },
  { value: Category.EDUCATION, label: "Education & Skills", icon: "📚" },
  { value: Category.ENTERTAINMENT, label: "Fun & Leisure", icon: "🎮" },
  { value: Category.SHOPPING, label: "Shopping & Retail", icon: "🛍" },
  { value: Category.HEALTH, label: "Health & Care", icon: "💊" },
  { value: Category.OTHER, label: "Bills & Utilities", icon: "📦" },
];

export function TransactionForm({ onSuccess, onCancel, initialData }: TransactionFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const isInitialSavings = initialData && isSavingsTransfer(initialData);
  const isInitialWithdraw = initialData && isSavingsWithdrawal(initialData);

  const [flowMode, setFlowMode] = useState<"income" | "expense" | "savings">(
    isInitialSavings ? "savings" : (initialData?.type === Type.EXPENSE ? "expense" : "income")
  );
  const [savingsDirection, setSavingsDirection] = useState<"deposit" | "withdraw">(
    isInitialWithdraw ? "withdraw" : "deposit"
  );

  const [type, setType] = useState<Type>(initialData ? initialData.type : Type.INCOME);
  const [category, setCategory] = useState<Category>(
    initialData?.category ?? Category.OTHER
  );
  const [titleValue, setTitleValue] = useState(initialData?.title || "");
  const [amountValue, setAmountValue] = useState(initialData?.amount ? String(initialData.amount) : "");
  const [dateValue, setDateValue] = useState(
    initialData ? new Date(initialData.date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0]
  );

  const handleFlowModeChange = (mode: "income" | "expense" | "savings") => {
    setFlowMode(mode);
    if (mode === "income") {
      setType(Type.INCOME);
      setCategory(Category.OTHER);
      if ((!initialData || isInitialSavings) && (titleValue.includes("Savings") || !titleValue)) setTitleValue("");
    } else if (mode === "expense") {
      setType(Type.EXPENSE);
      setCategory(Category.FOOD);
      if ((!initialData || isInitialSavings) && (titleValue.includes("Savings") || !titleValue)) setTitleValue("");
    } else {
      setCategory(Category.OTHER);
      if (savingsDirection === "deposit") {
        setType(Type.EXPENSE);
        if (!initialData || /^(deposit to|withdrawal from) my savings$/i.test(titleValue)) setTitleValue("Deposit to My Savings");
      } else {
        setType(Type.INCOME);
        if (!initialData || /^(deposit to|withdrawal from) my savings$/i.test(titleValue)) setTitleValue("Withdrawal from My Savings");
      }
    }
  };

  const handleSavingsDirectionChange = (dir: "deposit" | "withdraw") => {
    setSavingsDirection(dir);
    if (dir === "deposit") {
      setType(Type.EXPENSE);
      if (!initialData || /^(deposit to|withdrawal from) my savings$/i.test(titleValue)) setTitleValue("Deposit to My Savings");
    } else {
      setType(Type.INCOME);
      if (!initialData || /^(deposit to|withdrawal from) my savings$/i.test(titleValue)) setTitleValue("Withdrawal from My Savings");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    let finalTitle = titleValue.trim();
    let finalNote = (formData.get("note") as string)?.trim() || "";

    if (flowMode === "savings") {
      if (savingsDirection === "deposit") {
        if (!finalTitle) finalTitle = "Deposit to My Savings";
        if (!finalNote.includes("[SAVINGS_DEPOSIT]")) {
          finalNote = `[SAVINGS_DEPOSIT] ${finalNote}`.trim();
        }
      } else {
        if (!finalTitle) finalTitle = "Withdrawal from My Savings";
        if (!finalNote.includes("[SAVINGS_WITHDRAW]")) {
          finalNote = `[SAVINGS_WITHDRAW] ${finalNote}`.trim();
        }
      }
    }

    const data = {
      title: finalTitle,
      amount: amountValue || (formData.get("amount") as string),
      date: dateValue || (formData.get("date") as string),
      note: finalNote,
      type: flowMode === "savings" ? (savingsDirection === "deposit" ? Type.EXPENSE : Type.INCOME) : type,
      category: flowMode === "savings" ? Category.OTHER : category,
    };

    try {
      const isEditing = !!initialData;
      const url = isEditing ? `/api/transactions/${initialData.id}` : "/api/transactions";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        let errorMsg = isEditing ? "Error updating record" : "Error creating record";
        try {
          const errBody = await res.json();
          if (errBody?.message) errorMsg = errBody.message;
        } catch {}
        throw new Error(errorMsg);
      }

      toast.success(isEditing ? "Updated successfully!" : "Recorded successfully!");
      onSuccess();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : (initialData ? "Error updating record" : "Error creating record"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 3-way Mode toggle */}
      <div className="flex bg-[#F4F1FE] p-1.5 rounded-2xl border border-violet-100 gap-1">
        <button
          type="button"
          onClick={() => handleFlowModeChange("income")}
          className={cn(
            "flex-1 py-2 text-xs font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-1",
            flowMode === "income"
              ? "bg-white shadow-sm text-[#7C4AF4] scale-[1.01]"
              : "text-slate-500 hover:text-slate-800"
          )}
        >
          <span>💰</span> Money In
        </button>
        <button
          type="button"
          onClick={() => handleFlowModeChange("expense")}
          className={cn(
            "flex-1 py-2 text-xs font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-1",
            flowMode === "expense"
              ? "bg-white shadow-sm text-rose-600 scale-[1.01]"
              : "text-slate-500 hover:text-slate-800"
          )}
        >
          <span>💸</span> Money Out
        </button>
        <button
          type="button"
          onClick={() => handleFlowModeChange("savings")}
          className={cn(
            "flex-1 py-2 text-xs font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-1",
            flowMode === "savings"
              ? "bg-white shadow-sm text-[#0C0D1E] scale-[1.01]"
              : "text-slate-500 hover:text-slate-800"
          )}
        >
          <span>🏦</span> Savings Vault
        </button>
      </div>

      {/* Savings Sub-Toggle if flowMode === "savings" */}
      {flowMode === "savings" && (
        <div className="p-3 bg-purple-50/70 border border-purple-200/80 rounded-2xl space-y-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#7C4AF4] block">
            Vault Action
          </span>
          <div className="flex bg-white p-1 rounded-xl border border-purple-200/60 text-xs font-bold">
            <button
              type="button"
              onClick={() => handleSavingsDirectionChange("deposit")}
              className={cn(
                "flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5",
                savingsDirection === "deposit"
                  ? "bg-[#7C4AF4] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <span>📥</span> Move from Wallet to Savings
            </button>
            <button
              type="button"
              onClick={() => handleSavingsDirectionChange("withdraw")}
              className={cn(
                "flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5",
                savingsDirection === "withdraw"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              <span>📤</span> Withdraw Savings to Wallet
            </button>
          </div>
          <p className="text-[11px] text-slate-500 font-medium pl-1">
            {savingsDirection === "deposit" 
              ? "Locks cash away from your spendable wallet into your secure savings vault." 
              : "Returns money from your savings vault back into your active wallet to spend."}
          </p>
        </div>
      )}

      {/* Title */}
      <div className="space-y-1.5">
        <Input 
          label={
            flowMode === "savings" 
              ? (savingsDirection === "deposit" ? "Savings Deposit Description" : "Savings Withdrawal Description")
              : (flowMode === "expense" ? "Expense Description" : "Income / Allowance Source")
          } 
          name="title" 
          required 
          placeholder={
            flowMode === "savings"
              ? (savingsDirection === "deposit" ? "e.g. Deposit to My Savings" : "e.g. Withdrawal from My Savings")
              : (flowMode === "expense" ? "e.g. Canteen lunch, Train pass, Textbooks" : "e.g. Weekly Allowance, Tutoring fee")
          } 
          value={titleValue} 
          onChange={(e) => setTitleValue(e.target.value)}
        />
      </div>

      {/* Amount and Date */}
      <div className="grid grid-cols-2 gap-4">
        <Input 
          label="Amount (LKR)" 
          name="amount" 
          type="number" 
          step="0.01" 
          min="0.01" 
          required 
          placeholder="0.00" 
          value={amountValue} 
          onChange={(e) => setAmountValue(e.target.value)}
        />
        <Input 
          label="Date" 
          name="date" 
          type="date" 
          required 
          value={dateValue}
          onChange={(e) => setDateValue(e.target.value)}
        />
      </div>

      {/* Category Grid - Hidden for Savings Transfers */}
      {flowMode !== "savings" && (
        <div className="space-y-1.5">
          <span id="category-label" className="text-xs font-bold uppercase tracking-wider text-slate-600 block pl-0.5">Category</span>
          <div role="group" aria-labelledby="category-label" className="grid grid-cols-4 gap-2">
            {CATEGORIES.map((c) => (
              <button
                aria-pressed={category === c.value}
                key={c.value}
                type="button"
                onClick={() => setCategory(c.value)}
                className={cn(
                  "flex flex-col items-center justify-center p-2.5 rounded-2xl border text-xs font-bold transition-all duration-150",
                  category === c.value
                    ? "bg-purple-50 border-[#7C4AF4] text-[#6733DE] shadow-sm shadow-purple-500/10 scale-[1.02]"
                    : "bg-white/80 border-violet-100 text-slate-600 hover:bg-purple-50/40"
                )}
              >
                <span className="text-lg mb-1">{c.icon}</span>
                <span className="truncate w-full text-center text-[10px] leading-tight">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Optional Note */}
      <div className="space-y-1.5">
        <label htmlFor="transaction-note" className="text-xs font-bold uppercase tracking-wider text-slate-600 block pl-0.5">Note (Optional)</label>
        <textarea
          id="transaction-note" name="note"
          rows={2}
          className="flex w-full rounded-2xl border border-violet-200/80 bg-white/90 px-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400/50 focus:border-purple-400 shadow-sm resize-none transition-all"
          placeholder="Add memo, room number, or note..."
          defaultValue={initialData?.note?.replace(/\[SAVINGS_(?:DEPOSIT|WITHDRAW|POCKET[^\]]*)\]/gi, "").trim() || ""}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel} className="font-bold">
          Cancel
        </Button>
        <Button type="submit" variant="midnight" size="md" isLoading={isLoading} className="font-bold">
          {initialData 
            ? "Save Changes" 
            : flowMode === "savings"
            ? (savingsDirection === "deposit" ? "Deposit to Savings" : "Withdraw to Wallet")
            : (flowMode === "expense" ? "Record Expense" : "Record Allowance")}
        </Button>
      </div>
    </form>
  );
}

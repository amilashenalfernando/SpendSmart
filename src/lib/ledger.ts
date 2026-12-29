import type { Transaction } from "@prisma/client";

type Entry = Pick<Transaction, "title" | "note" | "type" | "amount" | "category">;

// Keep legacy title-based transfers readable alongside the current note markers.
export function isSavingsDeposit(t: Entry) {
  if (/\[SAVINGS_WITHDRAW\]/i.test(t.note || "")) return false;
  return /\[SAVINGS_(DEPOSIT\]|POCKET)/i.test(t.note || "") ||
    /(?:deposit|transfer) to my savings/i.test(t.title);
}

export function isSavingsWithdrawal(t: Entry) {
  return /\[SAVINGS_WITHDRAW\]/i.test(t.note || "") ||
    /withdrawn from savings|withdrawal from my savings/i.test(t.title);
}

export function isSavingsTransfer(t: Entry) {
  return isSavingsDeposit(t) || isSavingsWithdrawal(t);
}

export function summarizeLedger(entries: Entry[]) {
  // Accumulate integer cents. Internal transfers move cash but do not change surplus.
  let income = 0, expenses = 0, deposits = 0, withdrawals = 0;
  const categories: Record<string, { total: number; count: number }> = {};
  for (const entry of entries) {
    const cents = Math.round(entry.amount * 100);
    if (isSavingsDeposit(entry)) deposits += cents;
    else if (isSavingsWithdrawal(entry)) withdrawals += cents;
    else if (entry.type === "INCOME") income += cents;
    else {
      expenses += cents;
      const group = categories[entry.category] ??= { total: 0, count: 0 };
      group.total += cents;
      group.count++;
    }
  }
  for (const group of Object.values(categories)) group.total /= 100;
  const net = income - expenses;
  const vault = deposits - withdrawals;
  return {
    totalIncome: income / 100, totalExpenses: expenses / 100,
    totalSavingsDeposits: deposits / 100, totalSavingsWithdrawals: withdrawals / 100,
    netBalance: net / 100, walletBalance: (net - vault) / 100, vaultSavings: vault / 100,
    savingsRate: income > 0 ? Math.round(net * 100 / income) : 0,
    categories,
  };
}

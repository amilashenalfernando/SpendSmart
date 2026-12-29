"use client";

import { useMemo, useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Transaction, Type } from "@prisma/client";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from "date-fns";
import { useCurrency } from "@/components/providers/CurrencyProvider";

interface SpendingLineChartProps {
  transactions: Transaction[];
  monthDate: Date; // A date object representing the month to display
}

import { isSavingsTransfer } from "@/lib/ledger";

export function SpendingLineChart({ transactions, monthDate }: SpendingLineChartProps) {
  const { formatAmount } = useCurrency();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const data = useMemo(() => {
    const rawDate = monthDate instanceof Date ? monthDate : new Date(monthDate);
    const safeDate = !isNaN(rawDate.getTime()) ? rawDate : new Date();

    const start = startOfMonth(safeDate);
    const end = endOfMonth(safeDate);
    const days = eachDayOfInterval({ start, end });

    // Only process real living expenses, excluding savings transfers
    const expenses = transactions.filter(t => t.type === Type.EXPENSE && !isSavingsTransfer(t));

    return days.map(day => {
      const amount = expenses
        .filter(t => isSameDay(new Date(t.date), day))
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        date: format(day, "MMM dd"),
        amount,
      };
    });
  }, [transactions, monthDate]);

  if (!isMounted) {
    return (
      <div className="h-[300px] w-full min-w-0 flex items-center justify-center bg-purple-50/20 rounded-2xl">
        <div className="w-8 h-8 rounded-full border-2 border-violet-100 border-t-[#7C4AF4] animate-spin" />
      </div>
    );
  }

  const hasAnyExpense = data.some(d => d.amount > 0);
  if (!hasAnyExpense) {
    return (
      <div className="h-[300px] w-full min-w-0 flex flex-col items-center justify-center text-center p-6 bg-purple-50/20 rounded-2xl border border-dashed border-violet-200/60">
        <div className="w-10 h-10 rounded-2xl bg-white text-[#7C4AF4] flex items-center justify-center shadow-xs mb-2.5">
          <span className="text-xl">📈</span>
        </div>
        <p className="text-sm font-bold text-slate-700">No daily spending recorded for this month</p>
        <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
          Your daily expense trend line will plot here as you record purchases.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="date" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: "#64748b" }} 
            dy={10}
            minTickGap={20}
          />
          <YAxis 
            width={80}
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: "#64748b" }} 
            tickFormatter={(value) => formatAmount(value)}
          />
          <Tooltip
            cursor={{ stroke: "#94a3b8", strokeWidth: 1, strokeDasharray: "3 3" }}
            contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
            formatter={(value) => [formatAmount(Number(value)), "Daily Spending"]}
          />
          <Line 
            type="monotone" 
            dataKey="amount" 
            stroke="#7C3AED" 
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6, fill: "#7C3AED", stroke: "#fff", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

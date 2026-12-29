"use client";

import { useMemo, useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Transaction, Type } from "@prisma/client";
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { useCurrency } from "@/components/providers/CurrencyProvider";

interface MonthlyBarChartProps {
  monthDate?: Date;
  transactions: Transaction[];
}

import { isSavingsTransfer } from "@/lib/ledger";

export function MonthlyBarChart({ transactions, monthDate }: MonthlyBarChartProps) {
  const { formatAmount } = useCurrency();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const data = useMemo(() => {
    const months = Array.from({ length: 6 }).map((_, i) => {
      const d = subMonths(monthDate ?? new Date(), 5 - i);
      return {
        month: format(d, "MMM yyyy"),
        start: startOfMonth(d),
        end: endOfMonth(d),
        income: 0,
        expense: 0,
      };
    });

    transactions.forEach((t) => {
      // Exclude internal savings transfers so bar chart accurately measures real income and living expenses
      if (isSavingsTransfer(t)) return;

      const tDate = new Date(t.date);
      for (const m of months) {
        if (isWithinInterval(tDate, { start: m.start, end: m.end })) {
          if (t.type === Type.INCOME) m.income += t.amount;
          else m.expense += t.amount;
          break;
        }
      }
    });

    return months;
  }, [transactions, monthDate]);

  if (!isMounted) {
    return (
      <div className="h-[300px] w-full min-w-0 flex items-center justify-center bg-purple-50/20 rounded-2xl">
        <div className="w-8 h-8 rounded-full border-2 border-violet-100 border-t-[#7C4AF4] animate-spin" />
      </div>
    );
  }

  const hasAnyActivity = data.some(m => m.income > 0 || m.expense > 0);
  if (!hasAnyActivity) {
    return (
      <div className="h-[300px] w-full min-w-0 flex flex-col items-center justify-center text-center p-6 bg-purple-50/20 rounded-2xl border border-dashed border-violet-200/60">
        <div className="w-10 h-10 rounded-2xl bg-white text-[#7C4AF4] flex items-center justify-center shadow-xs mb-2.5">
          <span className="text-xl">📊</span>
        </div>
        <p className="text-sm font-bold text-slate-700">No transaction activity recorded yet</p>
        <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
          Log your income or living expenses to visualize your 6-month cashflow trajectory.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="month" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: "#64748b" }} 
            dy={10}
          />
          <YAxis 
            width={80}
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: "#64748b" }} 
            tickFormatter={(value) => formatAmount(value)}
          />
          <Tooltip
            cursor={{ fill: "rgba(124, 74, 244, 0.05)" }}
            contentStyle={{ borderRadius: "16px", border: "1px solid rgba(221, 213, 252, 0.8)", boxShadow: "0 10px 25px -5px rgba(12, 13, 30, 0.08)", background: "rgba(255, 255, 255, 0.95)" }}
            formatter={(value) => formatAmount(Number(value))}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: "12px", paddingTop: "20px" }} />
          <Bar dataKey="income" name="Inflow" fill="#7C4AF4" radius={[6, 6, 0, 0]} maxBarSize={36} />
          <Bar dataKey="expense" name="Outflow" fill="#F43F5E" radius={[6, 6, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

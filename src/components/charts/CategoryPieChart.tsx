"use client";

import { useMemo, useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Transaction, Type } from "@prisma/client";
import { useCurrency } from "@/components/providers/CurrencyProvider";

interface CategoryPieChartProps {
  transactions: Transaction[];
}

const COLORS = ['#7C3AED', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6', '#64748B'];

import { isSavingsTransfer } from "@/lib/ledger";

export function CategoryPieChart({ transactions }: CategoryPieChartProps) {
  const { formatAmount } = useCurrency();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const data = useMemo(() => {
    // Only genuine living expenses, excluding savings transfers
    const expenses = transactions.filter(t => t.type === Type.EXPENSE && !isSavingsTransfer(t));
    const categoryMap: Record<string, number> = {};
    
    expenses.forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });

    return Object.entries(categoryMap)
      .map(([name, value]) => ({ name: name.charAt(0) + name.slice(1).toLowerCase(), value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  if (!isMounted) {
    return (
      <div className="h-[300px] w-full min-w-0 flex items-center justify-center bg-purple-50/20 rounded-2xl">
        <div className="w-8 h-8 rounded-full border-2 border-violet-100 border-t-[#7C4AF4] animate-spin" />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="h-[300px] w-full flex items-center justify-center text-slate-500">
        No expense data for this period
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value) => formatAmount(Number(value))}
            contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: "12px", paddingTop: "20px" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

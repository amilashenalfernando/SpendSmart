import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { DashboardClient } from "./DashboardClient";
import { startOfMonth, endOfMonth, subMonths, format } from "date-fns";
import { summarizeLedger } from "@/lib/ledger";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    redirect("/login");
  }

  const userId = session.user.id;
  if (!userId) redirect("/login");

  const now = new Date();
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  const sixMonthsAgo = startOfMonth(subMonths(now, 5));

  // Fetch dashboard transactions in parallel for high-speed navigation
  const [currentMonthTransactions, sixMonthsTransactions] = await Promise.all([
    prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: currentMonthStart,
          lte: currentMonthEnd,
        },
      },
      orderBy: { date: "desc" },
    }),
    prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: sixMonthsAgo,
          lte: currentMonthEnd,
        },
      },
    }),
  ]);

  // Fetch all savings-related transactions to compute lifetime accumulated savings
  const allSavingsTransactions = await prisma.transaction.findMany({
    where: {
      userId,
      OR: [
        { note: { contains: "[SAVINGS", mode: "insensitive" } },
        { title: { contains: "savings", mode: "insensitive" } },
      ],
    },
  });

  const { vaultSavings: totalSavings } = summarizeLedger(allSavingsTransactions);
  const {
    totalIncome, totalExpenses, walletBalance, netBalance, savingsRate, categories,
    totalSavingsDeposits: monthlySavingsDeposits, totalSavingsWithdrawals: monthlySavingsWithdrawals,
  } = summarizeLedger(currentMonthTransactions);
  const topCategory = Object.entries(categories).sort((a, b) => b[1].total - a[1].total)[0]?.[0] || "";

  // Recent transactions
  const recentTransactions = currentMonthTransactions.slice(0, 10);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <div className="p-6 md:p-10 max-w-[1500px] mx-auto w-full min-h-screen bg-[#FAF9FD]">
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-[#7C4AF4] text-xs font-bold uppercase tracking-wider mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Personal & Household Finance
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-[#0C0D1E] tracking-tight">
            {getGreeting()}, <span className="text-[#7C4AF4]">{session.user.name?.split(' ')[0] || 'there'}</span>
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">Manage your budget, track expenses, and grow your savings.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-violet-100 shadow-sm">
           <div className="w-2 h-2 rounded-full bg-[#7C4AF4]"></div>
           <span className="text-xs font-bold text-slate-700 tracking-wide">{format(now, "EEEE, MMMM d, yyyy")}</span>
        </div>
      </div>

      <DashboardClient 
        stats={{ 
          totalIncome, 
          totalExpenses, 
          netBalance, savingsRate,
          walletBalance,
          topCategory,
          monthlySavingsDeposits,
          monthlySavingsWithdrawals,
          totalSavings
        }}
        recentTransactions={recentTransactions}
        chartTransactions={sixMonthsTransactions}
      />
    </div>
  );
}

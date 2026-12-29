import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { startOfMonth, endOfMonth, subMonths } from "date-fns";
import { ReportsClient } from "@/components/reports/ReportsClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: { month?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    redirect("/login");
  }

  // Safely parse and validate target month from search params or default to current date
  let targetDate = new Date();
  if (searchParams.month) {
    const rawMonth = String(searchParams.month).trim();
    const match = rawMonth.match(/^(\d{4})-(\d{1,2})$/);
    if (match) {
      const year = parseInt(match[1], 10);
      const monthNum = parseInt(match[2], 10);
      if (monthNum >= 1 && monthNum <= 12 && year >= 1970 && year <= 2100) {
        const parsed = new Date(Date.UTC(year, monthNum - 1, 1));
        if (!isNaN(parsed.getTime())) {
          targetDate = parsed;
        }
      }
    }
  }

  // Double safety check
  if (isNaN(targetDate.getTime())) {
    targetDate = new Date();
  }

  const userId = session.user.id;
  if (!userId) redirect("/login");

  const currentMonthStart = startOfMonth(targetDate);
  const currentMonthEnd = endOfMonth(targetDate);
  const sixMonthsAgo = startOfMonth(subMonths(targetDate, 5));
  const prevMonthDate = subMonths(targetDate, 1);
  const prevMonthStart = startOfMonth(prevMonthDate);
  const prevMonthEnd = endOfMonth(prevMonthDate);

  // Parallel fetch: current month, previous month (for growth metrics), and 6 months for trajectory
  const [currentMonthTransactions, prevMonthTransactions, sixMonthsTransactions] = await Promise.all([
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
          gte: prevMonthStart,
          lte: prevMonthEnd,
        },
      },
    }),
    prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: sixMonthsAgo,
          lte: currentMonthEnd,
        },
      },
      orderBy: { date: "asc" },
    }),
  ]);

  return (
    <div className="p-6 md:p-10 max-w-[1500px] mx-auto w-full min-h-screen bg-[#FAF9FD]">
      <ReportsClient
        user={session.user}
        targetDateStr={targetDate.toISOString()}
        currentMonthTransactions={currentMonthTransactions}
        sixMonthsTransactions={sixMonthsTransactions}
        prevMonthTransactions={prevMonthTransactions}
      />
    </div>
  );
}

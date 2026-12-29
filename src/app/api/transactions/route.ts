import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { summarizeLedger } from "@/lib/ledger";
import { Type, Category, Prisma } from "@prisma/client";

const VALID_TYPES = Object.values(Type);
const VALID_CATEGORIES = Object.values(Category);

async function getValidUserId(session: import("next-auth").Session | null): Promise<string | null> {
  if (!session || !session.user) return null;

  // 1. Check if session.user.id exists directly
  if (session.user.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true }
    });
    if (user) return user.id;
  }


  return null;
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = await getValidUserId(session);
    if (!userId) {
      return NextResponse.json({ message: "Unauthorized or session expired. Please log in again." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim();
    const category = searchParams.get("category");
    const type = searchParams.get("type");
    const month = searchParams.get("month"); // YYYY-MM
    let page = parseInt(searchParams.get("page") || "1", 10);
    let limit = parseInt(searchParams.get("limit") || "10", 10);

    if (isNaN(page) || page < 1) page = 1;
    if (isNaN(limit) || limit < 1 || limit > 100) limit = 10;

    const where: Prisma.TransactionWhereInput = {
      userId,
    };

    if (search && search.length > 0) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { note: { contains: search, mode: "insensitive" } },
      ];
    }
    if (category && VALID_CATEGORIES.includes(category as Category)) {
      where.category = category as Category;
    }
    const transfer: Prisma.TransactionWhereInput = {
      OR: [
        ...["[SAVINGS_DEPOSIT]", "[SAVINGS_WITHDRAW]", "[SAVINGS_POCKET"].map(marker => ({
          AND: [{ note: { not: null } }, { note: { contains: marker, mode: "insensitive" as const } }],
        })),
        ...["deposit to my savings", "transfer to my savings", "withdrawn from savings", "withdrawal from my savings"].map(title => ({
          title: { contains: title, mode: "insensitive" as const },
        })),
      ],
    };
    if (type === "SAVINGS") {
      where.AND = transfer;
    } else if (type && VALID_TYPES.includes(type as Type)) {
      where.type = type as Type;
      where.NOT = transfer;
    }
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const startDate = new Date(`${month}-01T00:00:00.000Z`);
      if (!isNaN(startDate.getTime())) {
        const endDate = new Date(startDate);
        endDate.setUTCMonth(endDate.getUTCMonth() + 1);
        where.date = {
          gte: startDate,
          lt: endDate,
        };
      }
    }

    const sort = searchParams.get("sort");
    const orderBy: Prisma.TransactionOrderByWithRelationInput[] = [
      sort === "amount_asc" ? { amount: "asc" } :
      sort === "amount_desc" ? { amount: "desc" } :
      sort === "date_asc" ? { date: "asc" } : { date: "desc" },
      { id: "asc" },
    ];
    if (searchParams.get("export") === "all") {
      const transactions = await prisma.transaction.findMany({ where, orderBy });
      return NextResponse.json({ transactions });
    }

    const [transactions, total, entries] = await Promise.all([
      prisma.transaction.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit }),
      prisma.transaction.count({ where }),
      prisma.transaction.findMany({
        where: { userId },
        select: { amount: true, type: true, note: true, title: true, category: true },
      }),
    ]);
    const summary = summarizeLedger(entries);
    return NextResponse.json({
      transactions,
      summary: { ...summary, totalCount: total },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    }, { status: 200 });
  } catch (error) {
    console.error("GET transactions error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = await getValidUserId(session);
    if (!userId) {
      return NextResponse.json({ message: "Unauthorized or session expired. Please log in again." }, { status: 401 });
    }

    const body = await req.json();
    const { title, amount, type, category, date, note } = body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json({ message: "Transaction title is required." }, { status: 400 });
    }

    const parsedAmount = typeof amount === "number" ? amount : parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0 || !isFinite(parsedAmount)) {
      return NextResponse.json({ message: "Amount must be a positive number greater than 0." }, { status: 400 });
    }
    if (parsedAmount > 100_000_000) {
      return NextResponse.json({ message: "Amount exceeds maximum supported limit." }, { status: 400 });
    }

    if (!VALID_TYPES.includes(type)) {
      return NextResponse.json({ message: "Invalid transaction type." }, { status: 400 });
    }

    if (!VALID_CATEGORIES.includes(category)) {
      return NextResponse.json({ message: "Invalid transaction category." }, { status: 400 });
    }

    let parsedDate = new Date();
    if (date) {
      parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return NextResponse.json({ message: "Invalid date format." }, { status: 400 });
      }
    }

    const transaction = await prisma.transaction.create({
      data: {
        title: title.trim(),
        amount: parsedAmount,
        type,
        category,
        date: parsedDate,
        note: note ? String(note).trim() : null,
        userId,
      },
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error("POST transaction error:", error);
    return NextResponse.json({ 
      message: "Failed to create transaction."
    }, { status: 500 });
  }
}

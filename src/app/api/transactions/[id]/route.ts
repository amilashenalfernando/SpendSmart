import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Type, Category } from "@prisma/client";

const VALID_TYPES = Object.values(Type);
const VALID_CATEGORIES = Object.values(Category);

async function getValidUserId(session: import("next-auth").Session | null): Promise<string | null> {
  if (!session || !session.user) return null;

  if (session.user.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true }
    });
    if (user) return user.id;
  }


  return null;
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const userId = await getValidUserId(session);
    if (!userId) {
      return NextResponse.json({ message: "Unauthorized or session expired. Please log in again." }, { status: 401 });
    }

    const transactionId = params.id;

    // Atomic ownership check & delete in a single query
    const deleteResult = await prisma.transaction.deleteMany({
      where: {
        id: transactionId,
        userId,
      },
    });

    if (deleteResult.count === 0) {
      return NextResponse.json({ message: "Transaction not found or unauthorized." }, { status: 404 });
    }

    return NextResponse.json({ message: "Transaction deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("DELETE transaction error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const userId = await getValidUserId(session);
    if (!userId) {
      return NextResponse.json({ message: "Unauthorized or session expired. Please log in again." }, { status: 401 });
    }

    const transactionId = params.id;
    const body = await req.json();
    const { title, amount, type, category, date, note } = body;

    // Verify ownership first
    const existing = await prisma.transaction.findFirst({
      where: {
        id: transactionId,
        userId,
      },
    });

    if (!existing) {
      return NextResponse.json({ message: "Transaction not found or unauthorized." }, { status: 404 });
    }

    const dataToUpdate: import("@prisma/client").Prisma.TransactionUpdateInput = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return NextResponse.json({ message: "Title cannot be empty." }, { status: 400 });
      }
      dataToUpdate.title = title.trim();
    }

    if (amount !== undefined) {
      const parsedAmount = typeof amount === "number" ? amount : parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0 || !isFinite(parsedAmount)) {
        return NextResponse.json({ message: "Amount must be a positive number." }, { status: 400 });
      }
      dataToUpdate.amount = parsedAmount;
    }

    if (type !== undefined) {
      if (!VALID_TYPES.includes(type)) {
        return NextResponse.json({ message: "Invalid transaction type." }, { status: 400 });
      }
      dataToUpdate.type = type;
    }

    if (category !== undefined) {
      if (!VALID_CATEGORIES.includes(category)) {
        return NextResponse.json({ message: "Invalid transaction category." }, { status: 400 });
      }
      dataToUpdate.category = category;
    }

    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return NextResponse.json({ message: "Invalid date format." }, { status: 400 });
      }
      dataToUpdate.date = parsedDate;
    }

    if (note !== undefined) {
      dataToUpdate.note = note ? String(note).trim() : null;
    }

    const updated = await prisma.transaction.update({
      where: { id: transactionId },
      data: dataToUpdate,
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("PUT transaction error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

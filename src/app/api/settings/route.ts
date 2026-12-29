import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, email, currentPassword, newPassword } = body;

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });


    if (!user) {
      return NextResponse.json({ message: "User account not found." }, { status: 404 });
    }

    const dataToUpdate: { name?: string; email?: string; password?: string } = {};

    // Name update
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 70) {
        return NextResponse.json({ message: "Name must be between 2 and 70 characters." }, { status: 400 });
      }
      dataToUpdate.name = name.trim();
    }

    // Email update
    if (email !== undefined) {
      if (typeof email !== "string") {
        return NextResponse.json({ message: "Invalid email format." }, { status: 400 });
      }
      const normalizedEmail = email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(normalizedEmail)) {
        return NextResponse.json({ message: "Please provide a valid email address." }, { status: 400 });
      }

      if (normalizedEmail !== user.email) {
        if (await prisma.account.findFirst({ where: { userId: user.id, provider: "google" } })) {
          return NextResponse.json({ message: "Linked Google email cannot be changed." }, { status: 400 });
        }
        const existingWithEmail = await prisma.user.findUnique({
          where: { email: normalizedEmail },
        });
        if (existingWithEmail) {
          return NextResponse.json({ message: "This email address is already in use." }, { status: 409 });
        }
        dataToUpdate.email = normalizedEmail;
      }
    }

    // Password update
    if (currentPassword || newPassword) {
      if (!user.password || !currentPassword || !newPassword) {
        return NextResponse.json({ message: "Both current and new passwords are required to change password." }, { status: 400 });
      }

      if (typeof newPassword !== "string" || newPassword.length < 8 || Buffer.byteLength(newPassword) > 72) {
        return NextResponse.json({ message: "New password must be at least 8 characters and at most 72 bytes." }, { status: 400 });
      }

      const isCurrentValid = await bcrypt.compare(currentPassword, user.password || "");
      if (!isCurrentValid) {
        return NextResponse.json({ message: "The current password you entered is incorrect." }, { status: 400 });
      }

      dataToUpdate.password = await bcrypt.hash(newPassword, 11);
    }

    const userId = user.id;
    const updatedUser = await prisma.$transaction(async tx => {
      if (dataToUpdate.email || dataToUpdate.password) {
        await tx.verificationToken.deleteMany({ where: { identifier: "reset:" + userId } });
      }
      return tx.user.update({
        where: { id: userId },
        data: dataToUpdate,
        select: { id: true, name: true, email: true },
      });
    });

    return NextResponse.json({
      message: "Settings updated successfully.",
      user: updatedUser,
    }, { status: 200 });
  } catch (error) {
    console.error("Settings update error:", error);
    return NextResponse.json({ message: "An unexpected error occurred." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true }
    });


    if (!user) {
      return NextResponse.json({ message: "User account not found." }, { status: 404 });
    }

    await prisma.user.delete({
      where: { id: user.id },
    });

    return NextResponse.json({ message: "Account and data deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Account deletion error:", error);
    return NextResponse.json({ message: "Failed to delete account." }, { status: 500 });
  }
}

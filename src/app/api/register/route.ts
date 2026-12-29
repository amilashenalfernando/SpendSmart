import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    let { name, email } = body;
    const { password } = body;

    // Type and existence check
    if (!name || typeof name !== "string" || !email || typeof email !== "string" || !password || typeof password !== "string") {
      return NextResponse.json({ message: "All fields are required." }, { status: 400 });
    }

    name = name.trim();
    email = email.trim().toLowerCase();

    if (name.length < 2 || name.length > 70) {
      return NextResponse.json({ message: "Name must be between 2 and 70 characters." }, { status: 400 });
    }

    if (!EMAIL_REGEX.test(email) || email.length > 100) {
      return NextResponse.json({ message: "Please provide a valid email address." }, { status: 400 });
    }

    // Password complexity & length check (max 72 to prevent bcrypt hash exhaustion vulnerability)
    if (password.length < 8) {
      return NextResponse.json({ message: "Password must be at least 8 characters long." }, { status: 400 });
    }
    if (Buffer.byteLength(password) > 72) {
      return NextResponse.json({ message: "Password cannot exceed 72 bytes." }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return NextResponse.json({ message: "An account with this email already exists." }, { status: 409 });
    }

    // Hash password with salt rounds = 11 for modern security
    const hashedPassword = await bcrypt.hash(password, 11);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      message: "Account created successfully.",
      user,
    }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ message: "An unexpected error occurred. Please try again." }, { status: 500 });
  }
}

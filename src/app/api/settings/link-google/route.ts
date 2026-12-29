import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || req.headers.get("x-link-google") !== "1") {
    return new NextResponse(null, { status: 403 });
  }
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set("spendsmart-link-google", session.user.id, {
    maxAge: 300, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return response;
}

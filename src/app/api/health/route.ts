import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const startTime = Date.now();
  try {
    // Perform a lightweight database query to verify connectivity
    await prisma.$queryRaw`SELECT 1`;
    const latency = Date.now() - startTime;

    return NextResponse.json({
      status: "healthy",
      database: "connected",
      latencyMs: latency,
      timestamp: new Date().toISOString(),
      provider: "postgresql",
    }, { status: 200 });
  } catch (error) {
    console.error("Health check failure:", error);
    return NextResponse.json({
      status: "unhealthy",
      database: "disconnected",
      error: "Database connection error",
      timestamp: new Date().toISOString(),
    }, { status: 503 });
  }
}

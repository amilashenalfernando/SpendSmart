import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const lifetime = 15 * 60_000;
const reply = (message: string, status = 200) => NextResponse.json({ message }, { status });
const accepted = () => reply("If the account exists, check your email for a reset link. It expires in 15 minutes.");
const invalid = () => reply("This link is invalid or expired. Request another reset link.", 400);

async function requestLink(email: string) {
  const { RESEND_API_KEY, RESET_EMAIL_FROM, NEXTAUTH_URL } = process.env;
  if (!RESEND_API_KEY || !RESET_EMAIL_FROM || !NEXTAUTH_URL) {
    return reply("Password recovery is not configured. Contact the site administrator.", 503);
  }
  const link = new URL("/forgot-password", NEXTAUTH_URL);
  if (link.protocol !== "https:" && link.hostname !== "localhost") {
    return reply("Password recovery requires a secure site URL.", 503);
  }
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, password: true } });
  if (!user?.password) return accepted();

  const identifier = "reset:" + user.id;
  const secret = randomBytes(32).toString("hex");
  const token = digest(secret);
  const now = Date.now();
  const issued = await prisma.$transaction(async tx => {
    const recent = await tx.verificationToken.findFirst({
      where: { identifier, expires: { gt: new Date(now + lifetime - 60_000) } },
    });
    if (recent) return false;
    await tx.verificationToken.deleteMany({ where: { identifier } });
    await tx.verificationToken.create({ data: { identifier, token, expires: new Date(now + lifetime) } });
    return true;
  }, { isolationLevel: "Serializable" });
  if (!issued) return accepted();

  // URL fragments stay out of HTTP requests and access logs.
  link.hash = "token=" + secret;
  try {
    const delivery = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        from: RESET_EMAIL_FROM, to: [email], subject: "Reset your SpendSmart password",
        text: "Use this single-use link within 15 minutes to reset your password:\n" + link.href +
          "\n\nIf you did not request this, ignore this email.",
      }),
    });
    if (!delivery.ok) throw new Error("Delivery failed");
  } catch {
    await prisma.verificationToken.deleteMany({ where: { token } });
    console.error("SpendSmart password reset email delivery failed");
  }
  return accepted();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (body?.action === "request" && typeof body.email === "string") {
      const email = body.email.trim().toLowerCase();
      if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return reply("Enter a valid email address.", 400);
      }
      return await requestLink(email);
    }
    if (body?.action !== "reset" || typeof body.token !== "string" || !/^[a-f0-9]{64}$/.test(body.token)) return invalid();
    const { newPassword } = body;
    if (typeof newPassword !== "string" || newPassword.length < 8 || Buffer.byteLength(newPassword) > 72) {
      return reply("Use at least 8 characters and at most 72 bytes.", 400);
    }
    const token = digest(body.token);
    const record = await prisma.verificationToken.findUnique({ where: { token } });
    if (!record?.identifier.startsWith("reset:") || record.expires <= new Date()) return invalid();
    const password = await bcrypt.hash(newPassword, 11);
    const changed = await prisma.$transaction(async tx => {
      const claimed = await tx.verificationToken.deleteMany({
        where: { token, identifier: record.identifier, expires: { gt: new Date() } },
      });
      if (claimed.count !== 1) return false;
      await tx.user.update({ where: { id: record.identifier.slice(6) }, data: { password } });
      return true;
    });
    return changed ? reply("Password updated. Sign in with your new password.") : invalid();
  } catch {
    return reply("Could not complete password recovery. Try again later.", 503);
  }
}

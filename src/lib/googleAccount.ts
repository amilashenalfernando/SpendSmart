import prisma from "@/lib/prisma";

type GoogleIdentity = { sub: string; email: string; name?: string | null; image?: string | null };
const publicFields = { id: true, name: true, email: true, image: true, role: true } as const;

// The provider subject, not the email, identifies a returning Google user.
export async function resolveGoogleAccount(identity: GoogleIdentity, sessionId?: string, linkId?: string) {
  const email = identity.email.trim().toLowerCase();
  const account = { provider: "google", providerAccountId: identity.sub, type: "oauth" };
  return prisma.$transaction(async tx => {
    const linked = await tx.account.findUnique({
      where: { provider_providerAccountId: { provider: "google", providerAccountId: identity.sub } },
      select: { user: { select: publicFields } },
    });
    if (linked) return sessionId && linked.user.id !== sessionId ? null : linked.user;

    const existing = await tx.user.findUnique({
      where: { email },
      select: { ...publicFields, accounts: { where: { provider: "google" }, select: { id: true } } },
    });
    if (existing) {
      if (sessionId !== existing.id || linkId !== existing.id || existing.accounts.length) return null;
      return tx.user.update({
        where: { id: existing.id, email },
        data: { accounts: { create: account }, emailVerified: new Date() },
        select: publicFields,
      });
    }
    if (sessionId || linkId) return null;
    return tx.user.create({
      data: {
        email, emailVerified: new Date(), name: identity.name || email.split("@")[0],
        image: identity.image, accounts: { create: account },
      },
      select: publicFields,
    });
  }, { isolationLevel: "Serializable" });
}

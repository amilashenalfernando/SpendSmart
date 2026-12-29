import NextAuth from "next-auth";
import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { authOptions } from "@/lib/auth";
import { resolveGoogleAccount } from "@/lib/googleAccount";

async function handler(req: NextRequest, context: { params: { nextauth: string[] } }) {
  return NextAuth(req, context, {
    ...authOptions,
    callbacks: {
      ...authOptions.callbacks,
      async signIn({ account, profile, user }) {
        if (account?.provider !== "google") return account?.provider === "credentials";
        const linkId = req.cookies.get("spendsmart-link-google")?.value;
        if (linkId) cookies().delete("spendsmart-link-google");
        if (!profile?.email || !("email_verified" in profile) || profile.email_verified !== true ||
            !profile.sub || profile.sub !== account.providerAccountId) return false;
        try {
          const session = await getToken({ req, secret: authOptions.secret });
          const owner = await resolveGoogleAccount({
            sub: profile.sub, email: profile.email, name: user.name, image: user.image,
          }, session?.sub, linkId);
          if (!owner) return "/login?error=OAuthAccountNotLinked";
          // NextAuth builds the JWT from this profile. Never use the Google subject as the ledger ID.
          Object.assign(user, owner);
          return true;
        } catch {
          return false;
        }
      },
    },
  });
}

export { handler as GET, handler as POST };

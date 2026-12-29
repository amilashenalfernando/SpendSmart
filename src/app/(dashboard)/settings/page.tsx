import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { SettingsClient } from "./SettingsClient";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, password: true, accounts: { where: { provider: "google" }, select: { id: true } } },
  });
  if (!user) redirect("/login");
  return (
    <div className="p-6 md:p-10 max-w-[1500px] mx-auto w-full min-h-screen bg-[#FAF9FD]">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-[#7C4AF4] text-xs font-bold uppercase tracking-wider mb-2.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          System Preferences
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-[#0C0D1E] tracking-tight">
          Account <span className="text-[#7C4AF4]">Settings</span>
        </h1>
        <p className="text-slate-500 mt-1.5 text-sm font-medium">
          Manage your personal credentials, currency localization, security, and cloud sync settings.
        </p>
      </div>

      <SettingsClient 
        googleEnabled={!!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)}
        googleLinked={user.accounts.length > 0}
        hasPassword={!!user.password}
        name={user.name || ""} 
        email={user.email || ""} 
      />
    </div>
  );
}

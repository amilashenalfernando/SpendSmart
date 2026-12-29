"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  PieChart, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { TransactionForm } from "@/components/forms/TransactionForm";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Transactions", href: "/transactions", icon: ArrowLeftRight },
  { name: "Reports", href: "/reports", icon: PieChart },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const { data: session } = useSession();

  const closeSidebar = () => {
    if (isOpen) setIsOpen(false);
  };

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 left-4 z-40 p-2.5 bg-white/90 backdrop-blur-md rounded-2xl shadow-md border border-violet-100 md:hidden transition-all active:scale-95"
        aria-label="Open navigation menu"
      >
        <Menu size={22} className="text-slate-800" />
      </button>

      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#0C0D1E]/40 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0 shadow-2xl md:shadow-none",
          "bg-white/95 backdrop-blur-xl border-r border-violet-100",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Top: Logo & Main Navigation */}
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Logo */}
          <div className="h-24 flex items-center justify-between px-8 border-b border-violet-100/60 shrink-0">
            <Link 
              href="/" 
              className="flex items-center gap-2.5 group" 
              onClick={closeSidebar} 
              title="SpendSmart Home"
            >
              <div className="w-8 h-8 rounded-full bg-[#0C0D1E] text-white flex items-center justify-center font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
                <span className="text-[#A78BFA] text-base font-black">+</span>
              </div>
              <span className="font-extrabold text-2xl text-[#0C0D1E] tracking-tight">
                Spend<span className="text-[#7C4AF4]">Smart</span>
              </span>
            </Link>
            <button 
              onClick={closeSidebar} 
              className="md:hidden text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-50 transition-all"
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="py-6 px-4 space-y-1.5 flex-1">
            <div className="px-4 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Main Menu
            </div>
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={closeSidebar}
                  className={cn(
                    "flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-200 group",
                    isActive
                      ? "bg-[#0C0D1E] text-white shadow-md shadow-purple-900/10"
                      : "text-slate-600 hover:bg-purple-50/70 hover:text-[#7C4AF4]"
                  )}
                >
                  <item.icon
                    size={19}
                    className={cn(
                      "transition-colors duration-200",
                      isActive ? "text-[#A78BFA]" : "text-slate-400 group-hover:text-[#7C4AF4]"
                    )}
                  />
                  {item.name}
                </Link>
              );
            })}

            {/* Quick Add Button */}
            <div className="pt-4 px-1">
              <button
                onClick={() => {
                  setIsTransactionModalOpen(true);
                  closeSidebar();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#7C4AF4] hover:bg-[#6837DE] active:scale-98 text-white text-xs font-extrabold shadow-md shadow-purple-500/25 transition-all"
              >
                <Plus size={16} strokeWidth={2.8} /> Add Transaction
              </button>
            </div>

          </div>
        </div>

        {/* Clean User Account Footer */}
        <div className="p-4 border-t border-violet-100/60 bg-[#FAF9FD] shrink-0">
          {session?.user && (
            <div className="flex items-center gap-3 p-2 rounded-2xl bg-white border border-violet-100 shadow-2xs">
              <div className="w-10 h-10 rounded-full bg-[#0C0D1E] text-[#A78BFA] font-black text-xs flex items-center justify-center shrink-0 border border-slate-800 shadow-2xs">
                {session.user.name 
                  ? session.user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() 
                  : "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-[#0C0D1E] truncate">{session.user.name || "User"}</p>
                <p className="text-[11px] text-slate-400 font-medium truncate">{session.user.email}</p>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Quick Add Transaction Modal */}
      <Modal
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
        title="New Transaction"
      >
        <TransactionForm
          onSuccess={() => {
            setIsTransactionModalOpen(false);
            router.refresh();
          }}
          onCancel={() => setIsTransactionModalOpen(false)}
        />
      </Modal>
    </>
  );
}

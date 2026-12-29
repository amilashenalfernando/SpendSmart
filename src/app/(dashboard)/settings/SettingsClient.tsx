"use client";

import { GoogleSignIn } from "@/components/GoogleSignIn";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useCurrency, type Currency } from "@/components/providers/CurrencyProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import toast from "react-hot-toast";
import { 
  User, 
  Coins, 
  ShieldAlert, 
  ShieldCheck, 
  CheckCircle2,
  KeyRound
} from "lucide-react";
import { cn } from "@/lib/utils";

export function SettingsClient({ name: initialName, email: initialEmail, googleEnabled, googleLinked, hasPassword }: { name: string; email: string; googleEnabled: boolean; googleLinked: boolean; hasPassword: boolean }) {
  const { update } = useSession();
  const { currency, code, rate, setCurrency } = useCurrency();
  const [pending, setPending] = useState<Currency | null>(null);
  const [inputRate, setInputRate] = useState("");

  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProfileLoading(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      if (res.ok) {
        toast.success("Profile details updated successfully");
        await update({ name, email });
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to update profile");
      }
    } catch {
      toast.error("An error occurred while saving profile");
    } finally {
      setIsProfileLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long");
      return;
    }

    setIsPasswordLoading(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (res.ok) {
        toast.success("Password updated successfully");
        setCurrentPassword("");
        setNewPassword("");
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to update password");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch("/api/settings", { method: "DELETE" });
      if (res.ok) {
        toast.success("Account deleted");
        signOut({ callbackUrl: "/" });
      } else {
        toast.error("Failed to delete account");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  const currencyOptions = [
    { value: "Rs", label: "Sri Lankan Rupee (LKR)", flag: "🇱🇰", symbol: "Rs." },
    { value: "$", label: "US Dollar (USD)", flag: "🇺🇸", symbol: "$" },
    { value: "€", label: "Euro (EUR)", flag: "🇪🇺", symbol: "€" },
    { value: "£", label: "British Pound (GBP)", flag: "🇬🇧", symbol: "£" },
    { value: "¥", label: "Japanese Yen (JPY)", flag: "🇯🇵", symbol: "¥" },
  ] as const;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* ========================================================================= */}
      {/* LEFT COLUMN (2 Cols): PROFILE, CURRENCY, PASSWORD */}
      {/* ========================================================================= */}
      <div className="lg:col-span-2 space-y-8">
        
        {/* Profile Information */}
        <div className="glass-card p-6 md:p-8 border-violet-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-[#7C4AF4] flex items-center justify-center border border-purple-100 shadow-sm">
              <User size={20} />
            </div>
            <div>
              <h2 className="text-xl font-black text-[#0C0D1E] tracking-tight">Profile Information</h2>
              <p className="text-xs text-slate-500 font-medium">Update your account name and registered contact email.</p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-5">
            <Input 
              label="Full Name" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
            />
            <Input 
              label="Email Address" 
              readOnly={googleLinked}
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
            <div className="pt-2 flex justify-end">
              <Button 
                type="submit" 
                variant="midnight" 
                isLoading={isProfileLoading} 
                className="font-black px-6 shadow-md"
              >
                Save Profile Changes
              </Button>
            </div>
          </form>
        </div>

        {/* Display Currency & Localization */}
        <div className="glass-card p-6 md:p-8 border-violet-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shadow-sm">
              <Coins size={20} />
            </div>
            <div>
              <h2 className="text-xl font-black text-[#0C0D1E] tracking-tight">Display Currency</h2>
              <p className="text-xs text-slate-500 font-medium">Display balances and PDFs in your chosen currency. Enter all amounts in LKR.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currencyOptions.map((c) => {
                const isSelected = (pending ?? currency) === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => {
                      if (c.value === "Rs") {
                        setCurrency("Rs", 1);
                        setPending(null);
                      } else {
                        setPending(c.value);
                        setInputRate(currency === c.value ? String(rate) : "");
                      }
                    }}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-2xl border text-left transition-all",
                      isSelected
                        ? "border-[#7C4AF4] bg-purple-50/50 shadow-sm ring-2 ring-purple-400/30"
                        : "border-violet-100 bg-white hover:border-violet-300"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{c.flag}</span>
                      <div>
                        <div className="text-xs font-black text-[#0C0D1E]">{c.label}</div>
                        <div className="text-[11px] text-slate-400 font-semibold">Symbol: {c.symbol}</div>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 size={18} className="text-[#7C4AF4]" />
                    )}
                  </button>
                );
              })}
            </div>
            {pending && (
              <form className="space-y-3" onSubmit={event => {
                event.preventDefault();
                const value = Number(inputRate);
                if (!Number.isFinite(value) || value <= 0) return toast.error("Enter a positive exchange rate.");
                setCurrency(pending, value);
                setPending(null);
                toast.success("Display rate saved");
              }}>
                <Input label={`LKR per 1 ${pending}`} type="number" min="0.000001" step="any" required
                  value={inputRate} onChange={event => setInputRate(event.target.value)} />
                <Button type="submit">Apply rate</Button>
                <Button type="button" variant="ghost" onClick={() => setPending(null)}>Cancel</Button>
              </form>
            )}
            <p className="text-xs text-slate-600 mt-2">
              Active: {code} {code !== "LKR" && `· 1 ${code} = ${rate} LKR`}. Rates are set manually on this device, not updated automatically.
            </p>
          </div>
        </div>

        {(googleLinked || googleEnabled) && (
          <section className="glass-card p-6 md:p-8">
            <h2 className="text-xl font-black">Google sign-in</h2>
            <p className="mt-2 text-sm text-slate-600">
              {googleLinked ? "Google is connected. Your account email is locked while linked." :
                "Choose the Google account with the same email as your SpendSmart account."}
              {!hasPassword && " Manage your password through Google."}
            </p>
            {!googleLinked && <GoogleSignIn link />}
          </section>
        )}

        {hasPassword && (
        <div className="glass-card p-6 md:p-8 border-violet-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shadow-sm">
              <KeyRound size={20} />
            </div>
            <div>
              <h2 className="text-xl font-black text-[#0C0D1E] tracking-tight">Update Password</h2>
              <p className="text-xs text-slate-500 font-medium">Ensure your account is protected with a secure password.</p>
            </div>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-5">
            <Input 
              label="Current Password" 
              type="password" 
              value={currentPassword} 
              onChange={(e) => setCurrentPassword(e.target.value)} 
              placeholder="Enter current password"
            />
            <Input 
              label="New Password (min 8 characters)" 
              type="password" 
              value={newPassword} 
              onChange={(e) => setNewPassword(e.target.value)} 
              placeholder="Create strong new password"
            />
            <div className="pt-2 flex justify-end">
              <Button 
                type="submit" 
                variant="midnight" 
                isLoading={isPasswordLoading} 
                disabled={!currentPassword || !newPassword} 
                className="font-black px-6 shadow-md"
              >
                Update Password
              </Button>
            </div>
          </form>
        </div>)}

      </div>

      {/* ========================================================================= */}
      {/* RIGHT COLUMN (1 Col): ACCOUNT STATUS, BACKUP, DANGER ZONE */}
      {/* ========================================================================= */}
      <div className="space-y-8">
        
        {/* User Identity & Security Shield */}
        <div className="glass-card p-6 border-violet-100 space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-3xl bg-[#7C4AF4] text-white flex items-center justify-center text-2xl font-black shadow-lg shadow-purple-600/20">
              {name ? name.charAt(0).toUpperCase() : "A"}
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Signed in
              </span>
              <h3 className="text-lg font-black text-[#0C0D1E] tracking-tight">{name || "Account Holder"}</h3>
              <p className="text-xs text-slate-400 font-medium">{email}</p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-violet-100 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Account Tier</span>
              <span className="font-extrabold text-[#0C0D1E]">Personal Free</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Database</span>
              <span className="font-extrabold text-emerald-600 flex items-center gap-1">
                <ShieldCheck size={14} /> Neon PostgreSQL
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Default Region</span>
              <span className="font-extrabold text-[#0C0D1E]">Sri Lanka (LKR)</span>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="rounded-[24px] bg-rose-50/50 p-6 border border-rose-200 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <ShieldAlert size={18} />
            </div>
            <div>
              <h3 className="text-base font-black text-rose-700">Danger Zone</h3>
              <p className="text-xs text-rose-500 font-medium">Irreversible actions</p>
            </div>
          </div>

          <p className="text-xs text-rose-600/90 font-medium leading-relaxed">
            Deleting your account will permanently wipe all your transactions, allowances, and personal records. This action cannot be undone.
          </p>

          <Button 
            variant="danger" 
            size="sm" 
            onClick={() => setIsDeleteModalOpen(true)}
            className="w-full font-bold text-xs"
          >
            Delete Entire Account
          </Button>
        </div>

      </div>

      {/* Confirmation Modal */}
      <Modal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        title="Confirm Account Deletion"
      >
        <div className="space-y-4">
          <p className="text-slate-600 text-sm">
            Are you sure you want to permanently delete your account? All your transaction ledger data, savings records, and preferences will be permanently wiped.
          </p>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteAccount} isLoading={isDeleting}>
              Yes, Delete Permanently
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}

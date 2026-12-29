"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const codes = { Rs: "LKR", "$": "USD", "€": "EUR", "£": "GBP", "¥": "JPY" } as const;
export type Currency = keyof typeof codes;
type Preference = { currency: Currency; rate: number };
const storageKey = "spendsmart_display_currency";
const base: Preference = { currency: "Rs", rate: 1 };

const CurrencyContext = createContext<(Preference & {
  code: string;
  setCurrency: (currency: Currency, rate: number) => void;
  formatAmount: (amount: number) => string;
}) | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [{ currency, rate }, setPreference] = useState(base);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && Object.prototype.hasOwnProperty.call(codes, saved.currency) &&
          saved.currency !== "Rs" && Number.isFinite(saved.rate) && saved.rate > 0) {
        setPreference(saved);
      }
    } catch { /* Keep LKR if browser storage is unavailable. */ }
  }, []);

  function setCurrency(currency: Currency, rate: number) {
    if (!Number.isFinite(rate) || rate <= 0) return;
    const preference = currency === "Rs" ? base : { currency, rate };
    setPreference(preference);
    try { localStorage.setItem(storageKey, JSON.stringify(preference)); } catch { /* Session only */ }
  }

  // Stored amounts and input fields are always LKR. Rate = LKR per display unit.
  const formatAmount = (amount: number) => {
    const value = amount / rate;
    const digits = Math.abs(value).toLocaleString("en-US", {
      minimumFractionDigits: 2, maximumFractionDigits: 2,
    });
    return (value < 0 ? "-" : "") + (currency === "Rs" ? "Rs. " : currency) + digits;
  };
  return (
    <CurrencyContext.Provider value={{ currency, code: codes[currency], rate, setCurrency, formatAmount }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error("useCurrency must be used within a CurrencyProvider");
  return context;
}

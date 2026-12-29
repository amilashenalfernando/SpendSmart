"use client";

import { SessionProvider } from "next-auth/react";
import { CurrencyProvider } from "@/components/providers/CurrencyProvider";
import { AppLoadingProvider } from "@/components/providers/AppLoadingProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CurrencyProvider>
        <AppLoadingProvider>
          {children}
        </AppLoadingProvider>
      </CurrencyProvider>
    </SessionProvider>
  );
}

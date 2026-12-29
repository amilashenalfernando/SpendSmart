"use client";

import { Toaster as HotToaster } from "react-hot-toast";

export function Toaster() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: "#0C0D1E",
          color: "#FFFFFF",
          border: "1px solid rgba(167, 139, 250, 0.25)",
          boxShadow: "0 12px 36px -6px rgba(12, 13, 30, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.08)",
          borderRadius: "18px",
          fontSize: "13px",
          fontWeight: 600,
          padding: "14px 18px",
          backdropFilter: "blur(16px)",
        },
        success: {
          iconTheme: { primary: "#10B981", secondary: "#0C0D1E" },
          style: {
            border: "1px solid rgba(16, 185, 129, 0.4)",
          },
        },
        error: {
          iconTheme: { primary: "#EF4444", secondary: "#0C0D1E" },
          style: {
            border: "1px solid rgba(239, 68, 68, 0.4)",
          },
        },
      }}
    />
  );
}

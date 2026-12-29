"use client";

import React, { 
  createContext, 
  useContext, 
  useState, 
  useEffect, 
  useCallback, 
  useRef,
  Suspense 
} from "react";
import { usePathname } from "next/navigation";
import { RefreshCw, RotateCw, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AppLoadingContextType {
  isLoading: boolean;
  message: string;
  startLoading: (customMessage?: string, maxDuration?: number) => void;
  stopLoading: () => void;
}

const AppLoadingContext = createContext<AppLoadingContextType>({
  isLoading: false,
  message: "Refreshing SpendSmart...",
  startLoading: () => {},
  stopLoading: () => {},
});

export const useAppLoading = () => useContext(AppLoadingContext);

function RouteChangeListener({ onRouteChanged }: { onRouteChanged: () => void }) {
  const pathname = usePathname();
  const prevPathname = useRef(pathname);

  useEffect(() => {
    if (prevPathname.current !== pathname) {
      prevPathname.current = pathname;
      onRouteChanged();
    }
  }, [pathname, onRouteChanged]);

  return null;
}

export function AppLoadingProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("Refreshing SpendSmart...");
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const MIN_DISPLAY_TIME = 1150; // Visible duration (~1.15s) so user comfortably sees and appreciates the full animation

  // Stop loading cleanly while guaranteeing the user sees the animation
  const stopLoading = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    const elapsed = Date.now() - startTimeRef.current;
    const remainingTime = Math.max(0, MIN_DISPLAY_TIME - elapsed);

    // Wait for remaining time so the animation doesn't flash and vanish
    timerRef.current = setTimeout(() => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setProgress(100);
      // Let user clearly see 100% completion before smooth fade out
      setTimeout(() => {
        setIsLoading(false);
        setTimeout(() => {
          setIsVisible(false);
        }, 200);
      }, 140);
    }, remainingTime);
  }, []);

  // Start loading with smooth progression and minimum display guarantee
  const startLoading = useCallback((customMessage = "Refreshing Workspace...") => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timerRef.current) clearTimeout(timerRef.current);

    startTimeRef.current = Date.now();
    setMessage(customMessage);
    setProgress(20);
    setIsVisible(true);
    setIsLoading(true);

    // Smooth, continuous progress increment across the entire display window
    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 94) {
          return 94;
        }
        if (prev < 55) {
          return prev + 3.8;
        }
        if (prev < 80) {
          return prev + 2.4;
        }
        return prev + 1.2;
      });
    }, 55);

    // Safety fallback auto-dismiss (never gets stuck)
    timerRef.current = setTimeout(() => {
      stopLoading();
    }, 3500);
  }, [stopLoading]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Show a crisp, noticeable refresh animation on initial page load / site refresh
  useEffect(() => {
    startTimeRef.current = Date.now();
    setMessage("Refreshing SpendSmart...");
    setProgress(20);
    setIsVisible(true);
    setIsLoading(true);

    const int = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) {
          clearInterval(int);
          return 92;
        }
        if (prev < 60) return prev + 5;
        return prev + 2.5;
      });
    }, 55);

    const stepComplete = setTimeout(() => {
      clearInterval(int);
      setProgress(100);
      setTimeout(() => {
        setIsLoading(false);
        setTimeout(() => {
          setIsVisible(false);
        }, 200);
      }, 140);
    }, 1050);

    return () => {
      clearInterval(int);
      clearTimeout(stepComplete);
    };
  }, []);

  // Global click listener for internal navigation links
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest("a");
      if (!target) return;

      const href = target.getAttribute("href");
      if (!href) return;

      // Ignore external, hash, new tab, download, mailto, etc.
      if (
        href.startsWith("http://") || 
        href.startsWith("https://") || 
        href.startsWith("mailto:") || 
        href.startsWith("tel:") || 
        href.startsWith("#") ||
        href.startsWith("javascript:") ||
        target.getAttribute("target") === "_blank" ||
        target.getAttribute("download") !== null ||
        e.metaKey || 
        e.ctrlKey || 
        e.shiftKey || 
        e.altKey
      ) {
        return;
      }

      try {
        const url = new URL(href, window.location.href);
        const targetPath = url.pathname;
        const currentPath = window.location.pathname;

        // Same page?
        if (targetPath === currentPath && url.search === window.location.search) {
          return;
        }

        // Helper to identify internal dashboard workspace sub-routes
        const isDashboardRoute = (path: string) => {
          return (
            path.startsWith("/dashboard") ||
            path.startsWith("/transactions") ||
            path.startsWith("/reports") ||
            path.startsWith("/settings")
          );
        };

        // If navigating internally between dashboard pages (e.g. Dashboard -> Transactions, Reports, Settings),
        // do NOT trigger the loading screen to ensure a fast, seamless, and user-friendly experience
        if (isDashboardRoute(currentPath) && isDashboardRoute(targetPath)) {
          return;
        }

        // Contextual refreshing message when entering the site or navigating across workspaces
        let msg = "Refreshing Workspace...";
        if (targetPath.startsWith("/dashboard")) {
          msg = "Launching Dashboard & Cashflow...";
        } else if (targetPath.startsWith("/login")) {
          msg = "Preparing Secure Access...";
        } else if (targetPath.startsWith("/register")) {
          msg = "Preparing New Workspace...";
        } else if (targetPath === "/") {
          msg = "Refreshing SpendSmart Home...";
        }

        startLoading(msg);
      } catch {
        // Safe fallback
      }
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
    };
  }, [startLoading]);

  return (
    <AppLoadingContext.Provider value={{ isLoading, message, startLoading, stopLoading }}>
      <Suspense fallback={null}>
        <RouteChangeListener onRouteChanged={stopLoading} />
      </Suspense>

      {/* Top Nano Gradient Progress Bar */}
      {isVisible && (
        <div 
          className={cn(
            "fixed top-0 left-0 right-0 h-[3px] z-[10000] transition-opacity duration-150 pointer-events-none",
            isLoading ? "opacity-100" : "opacity-0"
          )}
        >
          <div 
            className="h-full bg-gradient-to-r from-[#7C4AF4] via-emerald-400 to-[#7C4AF4] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Full-Screen Branded Site-Refreshing Loading Screen */}
      {isVisible && (
        <div
          className={cn(
            "fixed inset-0 z-[9999] flex flex-col items-center justify-center transition-all duration-200",
            isLoading 
              ? "opacity-100 bg-[#0C0D1E]/40 backdrop-blur-xl pointer-events-auto" 
              : "opacity-0 bg-transparent pointer-events-none"
          )}
          aria-live="polite"
        >
          {/* Ambient Glowing Lighting Orbs */}
          <div className="absolute w-[450px] h-[450px] bg-[#7C4AF4]/25 rounded-full blur-[130px] pointer-events-none animate-pulse" />
          <div className="absolute w-[300px] h-[300px] bg-emerald-500/15 rounded-full blur-[100px] pointer-events-none" />

          {/* Centered Glassmorphic Refreshing Card */}
          <div className="relative z-10 flex flex-col items-center text-center p-8 md:p-9 rounded-[32px] bg-white/95 backdrop-blur-2xl border border-violet-100/90 shadow-2xl shadow-purple-950/20 max-w-sm w-full mx-4 transform transition-all duration-200">
            
            {/* Spinning Refresh Halo & Emblem */}
            <div className="relative mb-5 flex items-center justify-center">
              {/* Outer Pulsing Glow */}
              <div className="absolute -inset-4 rounded-full bg-[#7C4AF4]/25 blur-xl animate-pulse" />
              
              {/* Animated Dashed Ring */}
              <div 
                className="absolute -inset-2.5 rounded-full border-2 border-dashed border-[#7C4AF4]/30 animate-spin" 
                style={{ animationDuration: "4s" }} 
              />
              
              {/* High-speed Refreshing Spinner Arc */}
              <div 
                className="absolute -inset-1 rounded-full border-2 border-t-[#7C4AF4] border-r-emerald-400 border-b-transparent border-l-transparent animate-spin" 
                style={{ animationDuration: "0.85s" }} 
              />

              {/* Central Emblem */}
              <div className="w-16 h-16 rounded-2xl bg-[#0C0D1E] text-white flex items-center justify-center shadow-xl shadow-purple-900/40 border border-white/10 relative z-10">
                <span className="text-[#A78BFA] text-3xl font-black leading-none">+</span>
              </div>

              {/* Floating Mini Refresh Badge */}
              <div className="absolute -bottom-1 -right-1 z-20 w-6 h-6 rounded-full bg-[#7C4AF4] text-white flex items-center justify-center shadow-md border-2 border-white">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "1.2s" }} />
              </div>
            </div>

            {/* Brand Title & Live Status */}
            <div className="space-y-1 mb-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100/70 text-[#7C4AF4] text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 absolute" />
                Refreshing Workspace
              </div>
              <h2 className="text-2xl font-black text-[#0C0D1E] tracking-tight">
                Spend<span className="text-[#7C4AF4]">Smart</span>
              </h2>
              <p className="text-xs font-bold text-slate-500 transition-all duration-150">
                {message}
              </p>
            </div>

            {/* Visual Progress Bar (Filling Smoothly & Fast) */}
            <div className="w-full max-w-[220px] h-2 rounded-full bg-violet-100 overflow-hidden relative mb-3">
              <div 
                className="h-full bg-gradient-to-r from-[#7C4AF4] via-indigo-500 to-emerald-400 rounded-full transition-all duration-150 ease-out" 
                style={{ width: `${progress}%` }}
              />
              <div className="absolute inset-y-0 w-16 bg-white/40 rounded-full animate-shimmer-sweep pointer-events-none" />
            </div>

            {/* Syncing Info Row */}
            <div className="w-full max-w-[220px] flex items-center justify-between text-[10px] font-extrabold mb-3.5 px-0.5">
              <span className={cn(
                "flex items-center gap-1.5 transition-colors duration-200",
                progress >= 100 ? "text-emerald-500 font-bold" : "text-[#7C4AF4]"
              )}>
                {progress >= 100 ? (
                  <>
                    <CheckCircle2 className="w-3 h-3 text-emerald-500 animate-in zoom-in-75 duration-200" />
                    Ready
                  </>
                ) : (
                  <>
                    <RotateCw className="w-2.5 h-2.5 animate-spin" style={{ animationDuration: "1s" }} />
                    Loading
                  </>
                )}
              </span>
              <span className={cn(
                "font-black transition-colors duration-200",
                progress >= 100 ? "text-emerald-600" : "text-slate-600"
              )}>
                {Math.min(100, Math.round(progress))}%
              </span>
            </div>

            {/* Micro Live Footer */}
            <div className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-widest pt-2.5 border-t border-violet-100/70 w-full flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Real-Time Cloud Ledger</span>
            </div>

          </div>
        </div>
      )}

      {children}
    </AppLoadingContext.Provider>
  );
}

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "midnight" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
  pill?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading, pill = true, children, disabled, ...props }, ref) => {
    const baseStyles = cn(
      "inline-flex items-center justify-center font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
      pill ? "rounded-full" : "rounded-2xl"
    );
    
    const variants = {
      primary: "bg-[#7C4AF4] text-white hover:bg-[#6E3BF0] shadow-md shadow-purple-500/25 hover:shadow-lg hover:shadow-purple-500/35",
      midnight: "bg-[#0C0D1E] text-white hover:bg-[#1C1D38] shadow-md shadow-slate-950/20 hover:border-purple-500/30",
      secondary: "bg-[#F4F1FE] text-[#6733DE] hover:bg-[#ECE7FD] border border-purple-100",
      outline: "border border-slate-200/90 bg-white/90 hover:bg-white text-slate-800 hover:border-purple-300 shadow-sm",
      ghost: "text-slate-600 hover:text-purple-600 hover:bg-purple-50/70",
      danger: "bg-rose-500 text-white hover:bg-rose-600 shadow-md shadow-rose-500/20",
    };

    const sizes = {
      sm: "h-9 px-4 text-xs tracking-wide",
      md: "h-11 px-6 text-sm tracking-wide",
      lg: "h-12 sm:h-14 px-8 text-sm sm:text-base tracking-wide font-bold",
      icon: "h-11 w-11 p-0",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin text-current" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };

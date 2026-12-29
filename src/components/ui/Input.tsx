import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-bold uppercase tracking-wider text-slate-600 block pl-0.5">
            {label}
          </label>
        )}
        <input
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={error ? inputId + "-error" : undefined}
          type={type}
          className={cn(
            "flex h-11 w-full rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400/50 focus:border-purple-400 disabled:cursor-not-allowed disabled:opacity-50 transition-all shadow-sm",
            error && "border-rose-400 focus:ring-rose-400/40",
            className
          )}
          ref={ref}
          {...props}
        />
        {error && <p id={inputId + "-error"} className="text-xs text-rose-500 font-medium pl-1">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };

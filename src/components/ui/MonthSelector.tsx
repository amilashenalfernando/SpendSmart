"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  ChevronDown, 
  Check, 
  Sparkles 
} from "lucide-react";
import { 
  format, 
  subMonths, 
  addMonths, 
  isSameMonth, 
} from "date-fns";

export function MonthSelector({ defaultMonth }: { defaultMonth: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse defaultMonth (e.g. "2026-10") safely
  const currentDate = parseSafeMonth(defaultMonth);
  const [selectedYear, setSelectedYear] = useState<number>(currentDate.getFullYear());

  useEffect(() => {
    setSelectedYear(parseSafeMonth(defaultMonth).getFullYear());
  }, [defaultMonth]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function parseSafeMonth(monthStr: string): Date {
    try {
      const match = (monthStr || "").match(/^(\d{4})-(\d{1,2})$/);
      if (match) {
        const y = parseInt(match[1], 10);
        const m = parseInt(match[2], 10);
        if (m >= 1 && m <= 12) {
          return new Date(y, m - 1, 1);
        }
      }
    } catch {}
    return new Date();
  }

  const navigateToMonth = (d: Date) => {
    const formatted = format(d, "yyyy-MM");
    router.push(`/reports?month=${formatted}`);
    setIsOpen(false);
  };

  const handlePrevMonth = () => {
    const prev = subMonths(currentDate, 1);
    navigateToMonth(prev);
  };

  const handleNextMonth = () => {
    const next = addMonths(currentDate, 1);
    navigateToMonth(next);
  };

  const isCurrentMonthNow = isSameMonth(currentDate, new Date());

  // Generate 6 recent quick presets
  const presets = Array.from({ length: 6 }).map((_, i) => {
    const d = subMonths(new Date(), i);
    return {
      date: d,
      key: format(d, "yyyy-MM"),
      label: i === 0 ? "This Month" : i === 1 ? "Last Month" : format(d, "MMMM"),
      sublabel: format(d, "MMM yyyy"),
      isCurrent: isSameMonth(d, currentDate),
    };
  });

  const MONTH_NAMES = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun", 
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  return (
    <div className="relative inline-flex items-center" ref={containerRef}>
      {/* Main Pill Navigator */}
      <div className="flex items-center bg-white/95 backdrop-blur-md rounded-full border border-violet-200/90 shadow-sm p-1 gap-1">
        
        {/* Previous Month Button */}
        <button
          type="button"
          onClick={handlePrevMonth}
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-[#7C4AF4] hover:bg-purple-50 transition-all active:scale-90"
          title="Previous Month"
          aria-label="Previous Month"
        >
          <ChevronLeft size={16} />
        </button>

        {/* Center Interactive Month Trigger */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-purple-50/70 transition-all group"
          title="Click to choose a specific month"
        >
          <div className="w-6 h-6 rounded-full bg-purple-50 flex items-center justify-center text-[#7C4AF4] group-hover:scale-110 transition-transform">
            <Calendar size={13} />
          </div>
          <span className="text-xs font-black text-[#0C0D1E] whitespace-nowrap">
            {format(currentDate, "MMMM yyyy")}
          </span>
          {isCurrentMonthNow && (
            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 tracking-wide">
              Current
            </span>
          )}
          <ChevronDown 
            size={13} 
            className={`text-slate-400 group-hover:text-[#7C4AF4] transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#7C4AF4]" : ""
            }`} 
          />
        </button>

        {/* Next Month Button */}
        <button
          type="button"
          onClick={handleNextMonth}
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-[#7C4AF4] hover:bg-purple-50 transition-all active:scale-90"
          title="Next Month"
          aria-label="Next Month"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Floating Interactive Popover */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-white rounded-3xl border border-violet-200/90 shadow-2xl shadow-purple-900/15 p-4 z-50 animate-in fade-in zoom-in-95 duration-200">
          
          {/* Header */}
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-violet-100">
            <span className="text-xs font-black text-[#0C0D1E] flex items-center gap-1.5">
              <Sparkles size={13} className="text-[#7C4AF4]" /> Select Statement Period
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Monthly Audit
            </span>
          </div>

          {/* Quick Presets */}
          <div className="mb-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 pl-1">
              Quick Switcher
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => navigateToMonth(preset.date)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-left ${
                    preset.isCurrent
                      ? "bg-[#0C0D1E] text-white shadow-xs"
                      : "bg-[#FAF9FD] text-slate-700 hover:bg-purple-50 hover:text-[#7C4AF4]"
                  }`}
                >
                  <span className="truncate">{preset.label}</span>
                  {preset.isCurrent && <Check size={12} className="text-[#A78BFA] shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Full Month Grid with Year Switcher */}
          <div className="pt-3 border-t border-violet-100">
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                All Months
              </span>
              {/* Year Switcher */}
              <div className="flex items-center gap-1 bg-purple-50 px-2 py-0.5 rounded-lg border border-purple-100">
                <button
                  type="button"
                  onClick={() => setSelectedYear((y) => y - 1)}
                  className="text-xs text-slate-500 hover:text-[#7C4AF4] px-1 font-bold"
                >
                  ‹
                </button>
                <span className="text-xs font-black text-[#7C4AF4] px-1">{selectedYear}</span>
                <button
                  type="button"
                  onClick={() => setSelectedYear((y) => y + 1)}
                  className="text-xs text-slate-500 hover:text-[#7C4AF4] px-1 font-bold"
                >
                  ›
                </button>
              </div>
            </div>

            {/* 12 Months Grid */}
            <div className="grid grid-cols-4 gap-1.5">
              {MONTH_NAMES.map((name, idx) => {
                const monthDate = new Date(selectedYear, idx, 1);
                const isSelected = isSameMonth(monthDate, currentDate);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => navigateToMonth(monthDate)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all text-center ${
                      isSelected
                        ? "bg-[#7C4AF4] text-white shadow-sm font-black"
                        : "bg-[#FAF9FD] text-slate-700 hover:bg-purple-100 hover:text-[#7C4AF4]"
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

"use client";

import { format } from "date-fns";
import { isSavingsDeposit, isSavingsWithdrawal, summarizeLedger } from "@/lib/ledger";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { Transaction, Type } from "@prisma/client";

interface PDFReportTemplateProps {
  user: { name?: string | null; email?: string | null };
  targetDate?: Date | string;
  periodLabel?: string;
  transactions: Transaction[];
  targetId?: string;
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  FOOD: { bg: "#FEF3C7", text: "#92400E", dot: "#F59E0B", label: "Food & Dining" },
  TRANSPORT: { bg: "#E0E7FF", text: "#3730A3", dot: "#6366F1", label: "Transport & Fuel" },
  HOUSING: { bg: "#EDE9FE", text: "#5B21B6", dot: "#8B5CF6", label: "Housing & Bills" },
  HEALTH: { bg: "#DCFCE7", text: "#166534", dot: "#10B981", label: "Health & Medical" },
  EDUCATION: { bg: "#E0F2FE", text: "#075985", dot: "#0284C7", label: "Education & Learning" },
  ENTERTAINMENT: { bg: "#FCE7F3", text: "#9D174D", dot: "#EC4899", label: "Entertainment & Leisure" },
  SHOPPING: { bg: "#FFE4E6", text: "#9F1239", dot: "#F43F5E", label: "Shopping & Retail" },
  OTHER: { bg: "#F1F5F9", text: "#475569", dot: "#64748B", label: "Other Expenses" },
};

export function PDFReportTemplate({ 
  user, 
  targetDate = new Date(), 
  periodLabel,
  transactions = [],
  targetId = "pdf-report-template" 
}: PDFReportTemplateProps) {
  // Safe date parsing
  const rawDate = targetDate instanceof Date ? targetDate : new Date(targetDate);
  const safeDate = !isNaN(rawDate.getTime()) ? rawDate : new Date();

  // User formatting
  const rawUserName = user?.name?.trim();
  const rawUserEmail = user?.email?.trim();
  const displayName = rawUserName || (rawUserEmail ? rawUserEmail.split("@")[0] : "Account holder");
  const displayEmail = rawUserEmail || "—";

  const { formatAmount, code, rate } = useCurrency();
  const { totalIncome, totalExpenses, netBalance, vaultSavings, savingsRate, categories, walletBalance } = summarizeLedger(transactions);
  const categoryExpenses = Object.fromEntries(Object.entries(categories).map(([key, group]) => [key, group.total]));

  // Period label
  let displayPeriod = "";
  if (periodLabel && periodLabel !== "Transaction Ledger Statement") {
    displayPeriod = periodLabel;
  } else if (transactions.length > 0) {
    const validDates = transactions
      .map(t => new Date(t.date).getTime())
      .filter(d => !isNaN(d));
    if (validDates.length > 0) {
      const minDate = new Date(Math.min(...validDates));
      const maxDate = new Date(Math.max(...validDates));
      if (minDate.getMonth() === maxDate.getMonth() && minDate.getFullYear() === maxDate.getFullYear()) {
        displayPeriod = format(minDate, "MMMM yyyy");
      } else {
        displayPeriod = `${format(minDate, "MMM yyyy")} - ${format(maxDate, "MMM yyyy")}`;
      }
    } else {
      displayPeriod = format(safeDate, "MMMM yyyy");
    }
  } else {
    displayPeriod = format(safeDate, "MMMM yyyy");
  }

  const statementRef = `SS-${format(safeDate, "yyyyMM")}-${Math.abs(displayName.split("").reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) | 0, 0) % 9000 + 1000)}`;
  const currentDateStr = format(new Date(), "dd MMMM yyyy, hh:mm a");

  // Sorted categories
  const sortedCategories = Object.entries(categoryExpenses)
    .sort((a, b) => b[1] - a[1]);

  return (
    <div 
      id={targetId} 
      style={{
        display: "none",
        width: "794px",
        boxSizing: "border-box",
        backgroundColor: "#FFFFFF",
        color: "#0F172A",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
        padding: "24px 28px 20px 28px",
      }}
    >
      {/* ========================================================================= */}
      {/* 1. CLEAN INSTITUTIONAL BRAND HEADER                                       */}
      {/* ========================================================================= */}
      <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse", marginBottom: "12px" }}>
        <colgroup>
          <col style={{ width: "55%" }} />
          <col style={{ width: "45%" }} />
        </colgroup>
        <tbody>
          <tr>
            {/* Left: Brand Identity */}
            <td style={{ verticalAlign: "middle" }}>
              <table style={{ borderCollapse: "collapse" }}>
                <tbody>
                  <tr>
                    <td style={{ verticalAlign: "middle", paddingRight: "10px" }}>
                      <div style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "9px",
                        backgroundColor: "#0C0D1E",
                        textAlign: "center",
                        lineHeight: "36px",
                      }}>
                        <span style={{ color: "#A78BFA", fontSize: "20px", fontWeight: 900 }}>+</span>
                      </div>
                    </td>
                    <td style={{ verticalAlign: "middle" }}>
                      <div style={{ fontSize: "22px", fontWeight: 900, color: "#0C0D1E", letterSpacing: "-0.5px", lineHeight: "1" }}>
                        Spend<span style={{ color: "#7C4AF4" }}>Smart</span>
                      </div>
                      <div style={{ fontSize: "9px", fontWeight: 800, color: "#64748B", marginTop: "2px", letterSpacing: "0.6px" }}>
                        PERSONAL WEALTH &amp; CASHFLOW STATEMENT
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>

            {/* Right: Statement Period & Metadata Badge */}
            <td style={{ verticalAlign: "middle", textAlign: "right" }}>
              <div style={{
                display: "inline-block",
                padding: "6px 14px",
                borderRadius: "8px",
                backgroundColor: "#FAF9FD",
                border: "1px solid #EDE9FE",
                textAlign: "right",
              }}>
                <div style={{ fontSize: "8.5px", fontWeight: 800, textTransform: "uppercase", color: "#7C4AF4", letterSpacing: "0.8px" }}>
                  Statement Period
                </div>
                <div style={{ fontSize: "14px", fontWeight: 900, color: "#0C0D1E", letterSpacing: "-0.3px", marginTop: "1px" }}>
                  {displayPeriod}
                </div>
                <div style={{ fontSize: "8.5px", fontWeight: 600, color: "#64748B", marginTop: "1px" }}>
                  Ref: <span style={{ color: "#0C0D1E", fontWeight: 800 }}>#{statementRef}</span>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Decorative Accent Line */}
      <div style={{
        height: "2.5px",
        width: "100%",
        borderRadius: "9999px",
        background: "linear-gradient(90deg, #7C4AF4 0%, #10B981 60%, #E2E8F0 100%)",
        marginBottom: "12px"
      }} />

      {/* ========================================================================= */}
      {/* 2. ACCOUNT HOLDER & STATEMENT PROFILE DOSSIER                             */}
      {/* ========================================================================= */}
      <table style={{
        width: "100%",
        tableLayout: "fixed",
        borderCollapse: "collapse",
        backgroundColor: "#FAF9FD",
        border: "1px solid #EDE9FE",
        borderRadius: "10px",
        marginBottom: "12px",
      }}>
        <colgroup>
          <col style={{ width: "50%" }} />
          <col style={{ width: "50%" }} />
        </colgroup>
        <tbody>
          <tr>
            {/* Account Holder Info */}
            <td style={{ padding: "10px 14px", verticalAlign: "middle" }}>
              <div style={{ fontSize: "8.5px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.8px", color: "#7C4AF4" }}>
                Prepared For
              </div>
              <div style={{ fontSize: "16px", fontWeight: 900, color: "#0C0D1E", letterSpacing: "-0.3px", marginTop: "1px" }}>
                {displayName}
              </div>
              <div style={{ fontSize: "10.5px", fontWeight: 600, color: "#475569", marginTop: "1px" }}>
                {displayEmail}
              </div>
            </td>

            {/* Account Status / Metadata */}
            <td style={{ padding: "10px 14px", verticalAlign: "middle", borderLeft: "1px solid #EDE9FE" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "9.5px" }}>
                <tbody>
                  <tr>
                    <td style={{ color: "#64748B", fontWeight: 600, padding: "1.5px 0" }}>Currency / Region:</td>
                    <td style={{ textAlign: "right", fontWeight: 800, color: "#7C4AF4", padding: "1.5px 0" }}>{code}{code !== "LKR" && ` (1 = ${rate} LKR)`}</td>
                  </tr>
                  <tr>
                    <td style={{ color: "#64748B", fontWeight: 600, padding: "1.5px 0" }}>Ledger Records:</td>
                    <td style={{ textAlign: "right", fontWeight: 800, color: "#0C0D1E", padding: "1.5px 0" }}>{transactions.length} Entries</td>
                  </tr>
                  <tr>
                    <td style={{ color: "#64748B", fontWeight: 600, padding: "1.5px 0" }}>Generated On:</td>
                    <td style={{ textAlign: "right", fontWeight: 700, color: "#475569", padding: "1.5px 0" }}>{currentDateStr}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>

      {/* ========================================================================= */}
      {/* 3. EXECUTIVE 3-CARD SUMMARY STRIP                                         */}
      {/* ========================================================================= */}
      <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "separate", borderSpacing: "8px 0", marginBottom: "12px" }}>
        <colgroup>
          <col style={{ width: "33.33%" }} />
          <col style={{ width: "33.33%" }} />
          <col style={{ width: "33.33%" }} />
        </colgroup>
        <tbody>
          <tr>
            {/* Card 1: Total Money In */}
            <td style={{
              backgroundColor: "#FFFFFF",
              border: "1.5px solid #BBF7D0",
              borderRadius: "10px",
              padding: "10px 12px",
              verticalAlign: "top",
            }}>
              <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "4px" }}>
                <tbody>
                  <tr>
                    <td style={{ fontSize: "8.5px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.5px", color: "#166534" }}>
                      Total Money In
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "8px", fontWeight: 900, backgroundColor: "#DCFCE7", color: "#15803D", padding: "1.5px 5px", borderRadius: "3px" }}>
                        Inflow
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div style={{ fontSize: "19px", fontWeight: 900, color: "#15803D", letterSpacing: "-0.5px", lineHeight: "1.2" }}>
                +{formatAmount(totalIncome)}
              </div>
              <div style={{ fontSize: "9px", fontWeight: 600, color: "#16A34A", marginTop: "3px" }}>
                Salary &amp; Income Receipts
              </div>
            </td>

            {/* Card 2: Total Money Out */}
            <td style={{
              backgroundColor: "#FFFFFF",
              border: "1.5px solid #FECDD3",
              borderRadius: "10px",
              padding: "10px 12px",
              verticalAlign: "top",
            }}>
              <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "4px" }}>
                <tbody>
                  <tr>
                    <td style={{ fontSize: "8.5px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.5px", color: "#9F1239" }}>
                      Total Money Out
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "8px", fontWeight: 900, backgroundColor: "#FFE4E6", color: "#E11D48", padding: "1.5px 5px", borderRadius: "3px" }}>
                        Outflow
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div style={{ fontSize: "19px", fontWeight: 900, color: "#E11D48", letterSpacing: "-0.5px", lineHeight: "1.2" }}>
                -{formatAmount(totalExpenses)}
              </div>
              <div style={{ fontSize: "9px", fontWeight: 600, color: "#F43F5E", marginTop: "3px" }}>
                Living &amp; Discretionary Outflows
              </div>
            </td>

            {/* Card 3: Net Cash Saved */}
            <td style={{
              backgroundColor: "#FAF9FD",
              border: "1.5px solid #EDE9FE",
              borderRadius: "10px",
              padding: "10px 12px",
              verticalAlign: "top",
            }}>
              <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "4px" }}>
                <tbody>
                  <tr>
                    <td style={{ fontSize: "8.5px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.5px", color: "#7C4AF4" }}>
                      Net savings
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "8px", fontWeight: 900, backgroundColor: "#EDE9FE", color: "#6D28D9", padding: "1.5px 5px", borderRadius: "3px" }}>
                        {savingsRate}% Saved
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div style={{
                fontSize: "19px",
                fontWeight: 900,
                color: netBalance >= 0 ? "#15803D" : "#E11D48",
                letterSpacing: "-0.5px",
                lineHeight: "1.2"
              }}>
                {netBalance >= 0 ? "+" : ""}{formatAmount(netBalance)}
              </div>
              <div style={{ fontSize: "9px", fontWeight: 600, color: "#64748B", marginTop: "3px" }}>
                Wallet change: {formatAmount(walletBalance)} · Vault: {formatAmount(vaultSavings)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* ========================================================================= */}
      {/* 4. EXPENSE CATEGORY BREAKDOWN                                             */}
      {/* ========================================================================= */}
      {sortedCategories.length > 0 && (
        <div style={{
          backgroundColor: "#FFFFFF",
          border: "1px solid #E2E8F0",
          borderRadius: "10px",
          padding: "10px 14px",
          marginBottom: "12px",
        }}>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "6px" }}>
            <tbody>
              <tr>
                <td style={{ fontSize: "9px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.8px", color: "#0C0D1E" }}>
                  Spending By Category
                </td>
                <td style={{ textAlign: "right", fontSize: "8.5px", fontWeight: 700, color: "#64748B" }}>
                  Distribution of Outflow
                </td>
              </tr>
            </tbody>
          </table>

          <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse" }}>
            <colgroup>
              <col style={{ width: "30%" }} />
              <col style={{ width: "42%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "18%" }} />
            </colgroup>
            <tbody>
              {sortedCategories.map(([cat, amount]) => {
                const percent = totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0;
                const config = CATEGORY_COLORS[cat] || CATEGORY_COLORS.OTHER;
                return (
                  <tr key={cat}>
                    {/* Category Name & Dot */}
                    <td style={{ padding: "3.5px 0", verticalAlign: "middle" }}>
                      <span style={{
                        display: "inline-block",
                        width: "7px",
                        height: "7px",
                        borderRadius: "50%",
                        backgroundColor: config.dot,
                        marginRight: "6px",
                        verticalAlign: "middle",
                      }} />
                      <span style={{ fontSize: "10.5px", fontWeight: 700, color: "#0F172A", verticalAlign: "middle" }}>
                        {config.label}
                      </span>
                    </td>

                    {/* Progress Bar */}
                    <td style={{ padding: "3.5px 8px", verticalAlign: "middle" }}>
                      <div style={{ height: "5px", width: "100%", backgroundColor: "#F1F5F9", borderRadius: "9999px", overflow: "hidden" }}>
                        <div style={{ width: `${Math.min(100, percent)}%`, height: "100%", backgroundColor: config.dot, borderRadius: "9999px" }} />
                      </div>
                    </td>

                    {/* Percentage */}
                    <td style={{ padding: "3.5px 4px", textAlign: "right", verticalAlign: "middle", fontSize: "9.5px", fontWeight: 800, color: "#64748B" }}>
                      {percent}%
                    </td>

                    {/* Amount */}
                    <td style={{ padding: "3.5px 0", textAlign: "right", verticalAlign: "middle", fontSize: "11px", fontWeight: 800, color: "#0F172A" }}>
                      {formatAmount(amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. ITEMIZED TRANSACTION LEDGER                                            */}
      {/* ========================================================================= */}
      <div style={{ marginBottom: "12px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "6px" }}>
          <tbody>
            <tr>
              <td style={{ fontSize: "9.5px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.8px", color: "#0C0D1E" }}>
                Itemized Activity Ledger
              </td>
              <td style={{ textAlign: "right", fontSize: "8.5px", fontWeight: 600, color: "#64748B" }}>
                {transactions.length} Records
              </td>
            </tr>
          </tbody>
        </table>

        <div style={{ border: "1px solid #E2E8F0", borderRadius: "9px", overflow: "hidden" }}>
          <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse" }}>
            <colgroup>
              <col style={{ width: "15%" }} />
              <col style={{ width: "39%" }} />
              <col style={{ width: "18%" }} />
              <col style={{ width: "14%" }} />
              <col style={{ width: "14%" }} />
            </colgroup>
            <thead>
              <tr style={{ backgroundColor: "#0C0D1E", color: "#FFFFFF" }}>
                <th style={{ textAlign: "left", padding: "8px 10px", fontSize: "8.5px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.6px" }}>
                  Date
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontSize: "8.5px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.6px" }}>
                  Description
                </th>
                <th style={{ textAlign: "left", padding: "8px 10px", fontSize: "8.5px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.6px" }}>
                  Category
                </th>
                <th style={{ textAlign: "center", padding: "8px 10px", fontSize: "8.5px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.6px" }}>
                  Type
                </th>
                <th style={{ textAlign: "right", padding: "8px 10px", fontSize: "8.5px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.6px" }}>
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {transactions
                .map((t, idx) => {
                  const isDeposit = isSavingsDeposit(t);
                  const isWithdraw = isSavingsWithdrawal(t);
                  const isIncome = t.type === Type.INCOME && !isWithdraw;
                  const isEven = idx % 2 === 0;
                  const amt = Number(t.amount) || 0;
                  const catKey = String(t.category || "OTHER").toUpperCase();
                  const config = CATEGORY_COLORS[catKey] || CATEGORY_COLORS.OTHER;
                  const catLabel = isDeposit || isWithdraw ? "Savings Vault" : config.label;

                  // Clean note by removing internal bracket flags
                  const cleanNote = t.note
                    ? t.note
                        .replace(/\[SAVINGS_DEPOSIT\]/gi, "")
                        .replace(/\[SAVINGS_WITHDRAW\]/gi, "")
                        .replace(/\[SAVINGS_POCKET[^\]]*\]/gi, "")
                        .trim()
                    : "";

                  return (
                    <tr
                      data-ledger-row="" key={t.id || idx}
                      style={{
                        backgroundColor: isEven ? "#FFFFFF" : "#F8FAFC",
                        borderBottom: "1px solid #F1F5F9",
                      }}
                    >
                      {/* 1. Date */}
                      <td style={{ padding: "7px 10px", fontSize: "9.5px", fontWeight: 700, color: "#64748B", verticalAlign: "middle" }}>
                        {format(new Date(t.date), "dd MMM yyyy")}
                      </td>

                      {/* 2. Description */}
                      <td style={{ padding: "7px 10px", verticalAlign: "middle" }}>
                        <div style={{ fontSize: "10.5px", fontWeight: 800, color: "#0F172A", lineHeight: "1.25" }}>
                          {t.title || "Uncategorized"}
                        </div>
                        {cleanNote && (
                          <div style={{ fontSize: "8.5px", color: "#94A3B8", fontWeight: 500, marginTop: "1px" }}>
                            {cleanNote}
                          </div>
                        )}
                      </td>

                      {/* 3. Category Badge */}
                      <td style={{ padding: "7px 10px", verticalAlign: "middle" }}>
                        <span style={{
                          display: "inline-block",
                          fontSize: "8.5px",
                          fontWeight: 700,
                          padding: "2px 6px",
                          borderRadius: "4px",
                          backgroundColor: isDeposit || isWithdraw ? "#EDE9FE" : config.bg,
                          color: isDeposit || isWithdraw ? "#6D28D9" : config.text,
                          whiteSpace: "nowrap",
                        }}>
                          {catLabel}
                        </span>
                      </td>

                      {/* 4. Type Badge */}
                      <td style={{ padding: "7px 10px", textAlign: "center", verticalAlign: "middle" }}>
                        <span style={{
                          display: "inline-block",
                          fontSize: "8px",
                          fontWeight: 900,
                          textTransform: "uppercase",
                          padding: "1.5px 5px",
                          borderRadius: "3px",
                          backgroundColor: isDeposit 
                            ? "#EDE9FE" 
                            : isWithdraw 
                            ? "#EEF2FF" 
                            : isIncome 
                            ? "#DCFCE7" 
                            : "#FFE4E6",
                          color: isDeposit 
                            ? "#6D28D9" 
                            : isWithdraw 
                            ? "#4338CA" 
                            : isIncome 
                            ? "#15803D" 
                            : "#BE123C",
                          whiteSpace: "nowrap",
                        }}>
                          {isDeposit ? "Vault Deposit" : isWithdraw ? "Vault Return" : isIncome ? "Inflow" : "Outflow"}
                        </span>
                      </td>

                      {/* 5. Amount */}
                      <td style={{
                        padding: "7px 10px",
                        textAlign: "right",
                        fontSize: "11px",
                        fontWeight: 900,
                        verticalAlign: "middle",
                        color: isDeposit
                          ? "#7C4AF4"
                          : isWithdraw
                          ? "#4338CA"
                          : isIncome
                          ? "#15803D"
                          : "#E11D48",
                      }}>
                        {isDeposit || (!isIncome && !isWithdraw) ? "-" : "+"}{formatAmount(amt)}
                      </td>
                    </tr>
                  );
                })}

              {transactions.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: "24px 0", textAlign: "center", color: "#94A3B8", fontSize: "10.5px", fontWeight: 700 }}>
                    No transactions recorded for this reporting period.
                  </td>
                </tr>
              )}
            </tbody>

            {/* Clean Reconciliation Summary Footer */}
            {transactions.length > 0 && (
              <tfoot>
                <tr style={{ backgroundColor: "#F8FAFC", borderTop: "1.5px solid #E2E8F0" }}>
                  <td colSpan={3} style={{ padding: "8px 10px", fontSize: "9px", fontWeight: 700, color: "#64748B", verticalAlign: "middle" }}>
                    Total Period Volume: <strong style={{ color: "#0F172A" }}>{transactions.length} Entries</strong>
                  </td>
                  <td style={{ textAlign: "right", padding: "8px 10px", fontSize: "8.5px", fontWeight: 800, color: "#64748B", textTransform: "uppercase" }}>
                    In / Out:
                  </td>
                  <td style={{ textAlign: "right", padding: "8px 10px", fontSize: "10.5px", fontWeight: 900, color: "#0F172A", whiteSpace: "nowrap" }}>
                    <span style={{ color: "#15803D" }}>+{formatAmount(totalIncome)}</span> / <span style={{ color: "#E11D48" }}>-{formatAmount(totalExpenses)}</span>
                  </td>
                </tr>
                <tr style={{ backgroundColor: "#0C0D1E", color: "#FFFFFF" }}>
                  <td colSpan={3} style={{ padding: "9px 10px", fontSize: "9.5px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    Net savings (income less expenses)
                  </td>
                  <td style={{ textAlign: "center", padding: "9px 10px" }}>
                    <span style={{
                      display: "inline-block",
                      fontSize: "8px",
                      fontWeight: 900,
                      backgroundColor: "rgba(52, 211, 153, 0.25)",
                      color: "#34D399",
                      padding: "1.5px 5px",
                      borderRadius: "3px",
                    }}>
                      {savingsRate}% Saved
                    </span>
                  </td>
                  <td style={{ textAlign: "right", padding: "9px 10px", fontSize: "12px", fontWeight: 900, color: netBalance >= 0 ? "#34D399" : "#F87171", whiteSpace: "nowrap" }}>
                    {netBalance >= 0 ? "+" : ""}{formatAmount(netBalance)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6. CLEAN CERTIFICATION FOOTER                                             */}
      {/* ========================================================================= */}
      <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse", borderTop: "1px solid #E2E8F0", paddingTop: "10px" }}>
        <colgroup>
          <col style={{ width: "70%" }} />
          <col style={{ width: "30%" }} />
        </colgroup>
        <tbody>
          <tr>
            <td style={{ verticalAlign: "middle" }}>
              <div style={{ fontSize: "9px", fontWeight: 800, color: "#0C0D1E" }}>
                SpendSmart Financial Management System • Personal Statement
              </div>
              <div style={{ fontSize: "8px", fontWeight: 500, color: "#64748B", marginTop: "1px" }}>
                Prepared for {displayName} ({displayEmail}) • Document Ref: #{statementRef}
              </div>
            </td>
            <td style={{ textAlign: "right", verticalAlign: "middle" }}>
              <div style={{
                display: "inline-block",
                padding: "4.5px 10px",
                borderRadius: "5px",
                backgroundColor: "#0C0D1E",
                color: "#FFFFFF",
                fontSize: "8px",
                fontWeight: 900,
                letterSpacing: "0.5px",
              }}>
                SPENDSMART STATEMENT
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

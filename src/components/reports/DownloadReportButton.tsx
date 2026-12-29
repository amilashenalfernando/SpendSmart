"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { toast } from "react-hot-toast";

interface DownloadReportButtonProps {
  prepare?: () => Promise<void>;
  onFinish?: () => void;
  disabled?: boolean;
  reportName: string;
  targetId: string;
  buttonText?: string;
  className?: string;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "midnight";
  size?: "sm" | "md" | "lg";
}

export function DownloadReportButton({ 
  prepare, onFinish, disabled,
  reportName, 
  targetId, 
  buttonText = "Download PDF",
  className = "",
  variant = "outline",
  size = "sm"
}: DownloadReportButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownload = async () => {
    const element = document.getElementById(targetId);
    if (!element) {
      toast.error("Statement content not ready yet");
      return;
    }

    try {
      setIsGenerating(true);
      
      await prepare?.();
      await document.fonts.ready;
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
      // Render bounded groups of whole rows rather than a single oversized canvas.
      const perPage = 14;
      const count = element.querySelectorAll("[data-ledger-row]").length;
      const pages = Math.max(1, Math.ceil(count / perPage));
      for (let index = 0; index < pages; index++) {
        const canvas = await html2canvas(element, {
          scale: 2, useCORS: true, logging: false, backgroundColor: "#ffffff",
          onclone: doc => {
            const copy = doc.getElementById(targetId)!;
            copy.style.display = "block";
            copy.querySelectorAll("[data-ledger-row]").forEach((row, i) => {
              if (Math.floor(i / perPage) !== index) row.remove();
            });
            if (index < pages - 1) copy.querySelector("tfoot")?.remove();
          },
        });
        if (!canvas.width || !canvas.height) throw new Error("Unable to render statement");
        if (index) pdf.addPage();
        const scale = Math.min(194 / canvas.width, 275 / canvas.height);
        const width = canvas.width * scale;
        pdf.addImage(canvas, "PNG", (210 - width) / 2, 8, width, canvas.height * scale, undefined, "FAST");
        pdf.setFontSize(9);
        pdf.text(`Page ${index + 1} of ${pages}`, 105, 290, { align: "center" });
        canvas.width = canvas.height = 0;
      }

      pdf.save(`${reportName.replace(/\s+/g, "_")}.pdf`);
      
      toast.success("PDF Statement downloaded successfully!");
    } catch (error) {
      console.error("PDF Generation Detailed Error:", error);
      toast.error(`Generation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      onFinish?.();
      setIsGenerating(false);
    }
  };

  return (
    <Button
      onClick={handleDownload}
      disabled={disabled || isGenerating}
      variant={variant}
      size={size}
      className={`gap-2 font-bold ${className}`}
    >
      {isGenerating ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin text-[#7C4AF4]" />
          <span>Generating PDF...</span>
        </>
      ) : (
        <>
          <Download className="h-4 w-4 text-[#7C4AF4]" />
          <span>{buttonText}</span>
        </>
      )}
    </Button>
  );
}

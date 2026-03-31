"use client";

import { useState, useRef, useEffect } from "react";
import { Download, FileText, FileSpreadsheet } from "lucide-react";
import { exportToPDF, exportToExcel } from "@/lib/export";
import { useAuth } from "@/context/AuthContext";

interface ExportDropdownProps {
  title: string;
  headers: string[];
  rows: (string | number)[][];
  disabled?: boolean;
}

export function ExportDropdown({ title, headers, rows, disabled }: ExportDropdownProps) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const baseName = title.replace(/\s+/g, "-").toLowerCase();
  const hasData = rows.length > 0;
  const companyName = user?.companyName;

  const handleExport = async (type: "pdf" | "excel") => {
    if (!hasData) return;
    setExporting(true);
    try {
      const options = companyName ? { companyName } : undefined;
      if (type === "pdf") await exportToPDF(headers, rows, `${baseName}.pdf`, options);
      else exportToExcel(headers, rows, `${baseName}.xlsx`, options);
      setOpen(false);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={disabled || !hasData || exporting}
        className="btn-secondary"
      >
        <Download size={16} />
        {exporting ? "Exporting..." : "Export"}
      </button>
      {open && (
        <div
          className="absolute right-0 top-full mt-1 py-1 rounded-lg shadow-lg border z-50 min-w-[140px]"
          style={{
            backgroundColor: "rgb(var(--bg-secondary))",
            borderColor: "rgb(var(--border))",
          }}
        >
          <button
            type="button"
            onClick={() => handleExport("pdf")}
            className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
            style={{ color: "rgb(var(--text-primary))" }}
          >
            <FileText size={16} />
            Export as PDF
          </button>
          <button
            type="button"
            onClick={() => handleExport("excel")}
            className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
            style={{ color: "rgb(var(--text-primary))" }}
          >
            <FileSpreadsheet size={16} />
            Export as Excel
          </button>
        </div>
      )}
    </div>
  );
}

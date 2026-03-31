import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

const BRAND_GREEN = [13, 118, 30] as [number, number, number];

/** Capitalise each word for heading text */
function toTitleCase(s: string): string {
  return s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

/** Fetch image and return as base64 data URL */
function getLogoDataUrl(): Promise<string> {
  return fetch("/logo-icon.png")
    .then((r) => r.blob())
    .then(
      (blob) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        })
    )
    .catch(() => "");
}

/**
 * Export table data to PDF: company name top-left, "Powered by Rentflow" + logo bottom-right
 */
export async function exportToPDF(
  headers: string[],
  rows: (string | number)[][],
  filename: string,
  options?: { companyName?: string }
): Promise<void> {
  const doc = new jsPDF({ orientation: "landscape" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let startY = 18;

  // Top left: company name or placeholder (50% larger than title)
  const companyName = options?.companyName?.trim() || "[Company name]";
  const titleFontSize = 11;
  const companyFontSize = Math.round(titleFontSize * 1.5);
  doc.setFontSize(companyFontSize);
  doc.text(companyName, 14, 14);
  startY = 22;

  const reportTitle = toTitleCase(filename.replace(/\.[^.]+$/, ""));
  doc.setFontSize(titleFontSize);
  doc.text(reportTitle, 14, startY);
  startY += 8;

  const logoDataUrl = await getLogoDataUrl();
  const capitalisedHeaders = headers.map((h) => toTitleCase(h));

  autoTable(doc, {
    head: [capitalisedHeaders],
    body: rows.map((row) => row.map((cell) => String(cell))),
    startY,
    styles: { fontSize: 9 },
    headStyles: { fillColor: BRAND_GREEN },
  });

  // Bottom right: "Powered by Rentflow" + logo (inline, logo 50% larger)
  const footerY = pageHeight - 18;
  const logoW = 21;
  const logoH = 21;
  const textRight = pageWidth - 14;
  const gap = 4;
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text("Powered by Rentflow", textRight - (logoDataUrl ? logoW + gap : 0), footerY, { align: "right" });
  if (logoDataUrl) {
    const logoYOffset = 8; // lower logo so it aligns with text baseline
    doc.addImage(logoDataUrl, "PNG", textRight - logoW, footerY - logoH + logoYOffset, logoW, logoH);
  }

  doc.setTextColor(0, 0, 0);
  doc.save(`${reportTitle}.pdf`);
}

/**
 * Export table data to Excel: company name top-left, "Powered by Rentflow" bottom-right
 */
export function exportToExcel(
  headers: string[],
  rows: (string | number)[][],
  filename: string,
  options?: { companyName?: string }
): void {
  const companyName = options?.companyName?.trim() || "[Company name]";
  const headerRows: (string | number)[][] = [[companyName], []];
  const capitalisedHeaders = headers.map((h) => toTitleCase(h));
  const dataRows = [capitalisedHeaders, ...rows];
  const maxCol = headers.length;
  const totalDataRows = dataRows.length;
  const footerRowIndex = totalDataRows + 2 + 2;
  const footerRow: (string | number)[] = new Array(maxCol).fill("");
  footerRow[maxCol - 1] = "Powered by Rentflow";
  const allRows = [...headerRows, ...dataRows, [], footerRow];
  const ws = XLSX.utils.aoa_to_sheet(allRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  const baseName = toTitleCase(filename.replace(/\.[^.]+$/, ""));
  XLSX.writeFile(wb, `${baseName}.xlsx`);
}

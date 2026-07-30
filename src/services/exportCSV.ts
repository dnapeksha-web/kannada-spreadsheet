/**
 * CSV ರಫ್ತು ಸೇವೆ (CSV export service).
 */

import { buildCellRef } from "../engine/references";

export function generateCSV(
  rows: number,
  cols: number,
  getDisplayValue: (cellId: string) => string,
): string {
  const lines: string[] = [];
  for (let row = 0; row < rows; row++) {
    const rowValues: string[] = [];
    for (let col = 0; col < cols; col++) {
      const cellId = buildCellRef(col, row);
      const value = getDisplayValue(cellId);
      rowValues.push(`"${value.replace(/"/g, '""')}"`);
    }
    lines.push(rowValues.join(","));
  }
  return lines.join("\n");
}

export function downloadCSV(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

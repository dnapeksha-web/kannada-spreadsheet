/**
 * JSON ರಫ್ತು ಸೇವೆ (JSON export service).
 */

import type { CellsMap } from "../types/cell";

export interface SpreadsheetExport {
  name: string;
  cells: CellsMap;
  exported: string;
}

export function buildExportPayload(
  name: string,
  cells: CellsMap,
): SpreadsheetExport {
  return { name, cells, exported: new Date().toISOString() };
}

export function downloadJSON(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename.endsWith(".json") ? filename : `${filename}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

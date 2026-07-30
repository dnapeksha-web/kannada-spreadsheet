/**
 * localStorage ಆಧಾರಿತ ಶೇಖರಣಾ ಸೇವೆ (localStorage-based persistence service).
 */

import type { SpreadsheetListItem, SpreadsheetRecord } from "../types/spreadsheet";

const SPREADSHEET_KEY_PREFIX = "spreadsheet_";
const SPREADSHEET_LIST_KEY = "spreadsheets";

function spreadsheetKey(id: string): string {
  return `${SPREADSHEET_KEY_PREFIX}${id}`;
}

export function loadSpreadsheet(id: string): SpreadsheetRecord | null {
  const raw = localStorage.getItem(spreadsheetKey(id));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SpreadsheetRecord;
  } catch {
    return null;
  }
}

export function saveSpreadsheet(record: SpreadsheetRecord): void {
  localStorage.setItem(spreadsheetKey(record.id), JSON.stringify(record));

  const list = loadSpreadsheetList();
  const existingIndex = list.findIndex((item) => item.id === record.id);
  const listItem: SpreadsheetListItem = {
    id: record.id,
    name: record.name,
    lastModified: record.lastModified,
  };

  if (existingIndex >= 0) {
    list[existingIndex] = listItem;
  } else {
    list.unshift(listItem);
  }

  localStorage.setItem(SPREADSHEET_LIST_KEY, JSON.stringify(list));
}

export function loadSpreadsheetList(): SpreadsheetListItem[] {
  const raw = localStorage.getItem(SPREADSHEET_LIST_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as SpreadsheetListItem[];
  } catch {
    return [];
  }
}

export function clearAllData(): void {
  localStorage.clear();
}

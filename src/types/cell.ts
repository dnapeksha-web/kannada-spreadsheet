import type { CellFormatting } from "./formatting";

/**
 * ಒಂದು ಕೋಶದ ಕಚ್ಚಾ ಡೇಟಾ (raw stored data for a single cell).
 * `value` ಎಂಬುದು ಬಳಕೆದಾರ ಟೈಪ್ ಮಾಡಿದ ಕಚ್ಚಾ ಪಠ್ಯ ಅಥವಾ ಸೂತ್ರ (e.g. "=A1+B1").
 */
export interface CellData {
  value: string;
  formatting: CellFormatting;
}

export type CellsMap = Record<string, CellData>;

/** ಸೂತ್ರದ ಮೌಲ್ಯಮಾಪನದ ಫಲಿತಾಂಶ (result of formula evaluation) */
export type CellValue = number | string;

/** ಬೆಂಬಲಿತ ದೋಷ ಸಂಕೇತಗಳು (supported error codes) */
export type CellErrorCode =
  | "#ERROR"
  | "#DIV/0"
  | "#REF"
  | "#NAME"
  | "#CIRCULAR";

export const CELL_ERROR_CODES: readonly CellErrorCode[] = [
  "#ERROR",
  "#DIV/0",
  "#REF",
  "#NAME",
  "#CIRCULAR",
];

export function isCellErrorValue(value: CellValue): value is CellErrorCode {
  return (
    typeof value === "string" &&
    (CELL_ERROR_CODES as readonly string[]).includes(value)
  );
}

export const EMPTY_CELL: CellData = { value: "", formatting: {} };

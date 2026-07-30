/**
 * ಕೋಶ ಉಲ್ಲೇಖಗಳ ಪಾರ್ಸಿಂಗ್ ಮತ್ತು ಫಾರ್ಮ್ಯಾಟಿಂಗ್ (cell reference parsing/formatting).
 * A1, B2, AA10, AZ25 ರೀತಿಯ ಉಲ್ಲೇಖಗಳನ್ನು ಬೆಂಬಲಿಸುತ್ತದೆ.
 */

export interface ParsedCellRef {
  col: number; // 0-based column index
  row: number; // 0-based row index
}

const CELL_REF_PATTERN = /^([A-Za-z]+)([0-9]+)$/;

/** "A" -> 0, "B" -> 1, "Z" -> 25, "AA" -> 26, "AZ" -> 51 */
export function columnLetterToIndex(letters: string): number {
  let result = 0;
  const upper = letters.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    result = result * 26 + (upper.charCodeAt(i) - 64);
  }
  return result - 1;
}

/** 0 -> "A", 25 -> "Z", 26 -> "AA" */
export function columnIndexToLetter(index: number): string {
  let n = index + 1;
  let letters = "";
  while (n > 0) {
    const remainder = (n - 1) % 26;
    letters = String.fromCharCode(65 + remainder) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

export function buildCellRef(col: number, row: number): string {
  return `${columnIndexToLetter(col)}${row + 1}`;
}

export function isValidCellRefFormat(ref: string): boolean {
  return CELL_REF_PATTERN.test(ref.trim());
}

export function parseCellRef(ref: string): ParsedCellRef | null {
  const match = CELL_REF_PATTERN.exec(ref.trim());
  if (!match) return null;
  const col = columnLetterToIndex(match[1]);
  const row = parseInt(match[2], 10) - 1;
  if (row < 0) return null;
  return { col, row };
}

/** A1:B3 ರೀತಿಯ ವ್ಯಾಪ್ತಿಯನ್ನು ಪ್ರತ್ಯೇಕ ಕೋಶ ಉಲ್ಲೇಖಗಳಾಗಿ ವಿಸ್ತರಿಸುತ್ತದೆ (expands a range into individual cell refs) */
export function expandRange(startRef: string, endRef: string): string[] {
  const start = parseCellRef(startRef);
  const end = parseCellRef(endRef);
  if (!start || !end) return [];

  const minCol = Math.min(start.col, end.col);
  const maxCol = Math.max(start.col, end.col);
  const minRow = Math.min(start.row, end.row);
  const maxRow = Math.max(start.row, end.row);

  const cells: string[] = [];
  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      cells.push(buildCellRef(col, row));
    }
  }
  return cells;
}

export function isRefWithinGrid(
  ref: string,
  totalRows: number,
  totalCols: number,
): boolean {
  const parsed = parseCellRef(ref);
  if (!parsed) return false;
  return (
    parsed.row >= 0 &&
    parsed.row < totalRows &&
    parsed.col >= 0 &&
    parsed.col < totalCols
  );
}

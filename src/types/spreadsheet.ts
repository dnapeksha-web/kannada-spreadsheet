import type { CellsMap } from "./cell";

/** ಗ್ರಿಡ್ ಗಾತ್ರ (grid dimensions) - 30 ಸಾಲುಗಳು, 26 ಕಾಲಂಗಳು (A-Z) */
export const GRID_ROWS = 30;
export const GRID_COLS = 26;

/** localStorage ನಲ್ಲಿ ಉಳಿಸಲಾದ ಪೂರ್ಣ ಸ್ಪ್ರೆಡ್‌ಶೀಟ್ ದಾಖಲೆ */
export interface SpreadsheetRecord {
  id: string;
  name: string;
  cells: CellsMap;
  lastModified: number;
}

/** ಮುಖಪುಟದಲ್ಲಿ ತೋರಿಸಲಾಗುವ ಪಟ್ಟಿ ಪ್ರವೇಶ (list entry shown on the home page) */
export interface SpreadsheetListItem {
  id: string;
  name: string;
  lastModified: number;
}

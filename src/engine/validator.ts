/**
 * ವ್ಯಾಲಿಡೇಶನ್ ಸಹಾಯಕಗಳು (validation helpers) - ಗ್ರಿಡ್ ಮಿತಿ ಮತ್ತು ಸೂತ್ರ ಉಲ್ಲೇಖಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ.
 */

import { isRefWithinGrid } from "./references";

export interface GridBounds {
  rows: number;
  cols: number;
}

/** ಎಲ್ಲಾ ಉಲ್ಲೇಖಗಳು ಗ್ರಿಡ್ ಮಿತಿಯೊಳಗೆ ಇವೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸುತ್ತದೆ */
export function areAllRefsWithinGrid(
  refs: string[],
  bounds: GridBounds,
): boolean {
  return refs.every((ref) => isRefWithinGrid(ref, bounds.rows, bounds.cols));
}

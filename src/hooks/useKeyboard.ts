/**
 * useKeyboard - ಗ್ರಿಡ್ ಮೇಲಿನ ಬಾಣದ ಗುರುತು/Tab/Enter/Escape ಕೀಬೋರ್ಡ್ ನ್ಯಾವಿಗೇಶನ್.
 */

import { useCallback } from "react";
import { buildCellRef, parseCellRef } from "../engine/references";

interface UseKeyboardOptions {
  rows: number;
  cols: number;
  selectedCell: string;
  onSelect: (cellId: string) => void;
}

export function useKeyboard({ rows, cols, selectedCell, onSelect }: UseKeyboardOptions) {
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      // ಕೋಶ ಎಡಿಟಿಂಗ್ ಮೋಡ್‌ನಲ್ಲಿದ್ದಾಗ (input ಒಳಗೆ) ನ್ಯಾವಿಗೇಶನ್ ಅನ್ನು ಬಿಟ್ಟುಬಿಡಿ -
      // input ತನ್ನದೇ ಆದ ಕೀ ಹ್ಯಾಂಡ್ಲಿಂಗ್ ಹೊಂದಿದೆ (Enter/Escape/Tab ಮೂಲಕ ಕಮಿಟ್ ಮಾಡುತ್ತದೆ)
      if (event.target instanceof HTMLInputElement) return;

      const parsed = parseCellRef(selectedCell);
      if (!parsed) return;
      let { col, row } = parsed;

      switch (event.key) {
        case "ArrowUp":
          row = Math.max(0, row - 1);
          break;
        case "ArrowDown":
        case "Enter":
          row = Math.min(rows - 1, row + 1);
          break;
        case "ArrowLeft":
          col = Math.max(0, col - 1);
          break;
        case "ArrowRight":
          col = Math.min(cols - 1, col + 1);
          break;
        case "Tab":
          event.preventDefault();
          if (event.shiftKey) {
            col = Math.max(0, col - 1);
          } else {
            col = Math.min(cols - 1, col + 1);
          }
          break;
        default:
          return;
      }

      event.preventDefault();
      onSelect(buildCellRef(col, row));
    },
    [rows, cols, selectedCell, onSelect],
  );

  return { handleKeyDown };
}

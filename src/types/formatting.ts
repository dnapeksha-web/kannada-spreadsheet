/**
 * ಕೋಶ ಫಾರ್ಮ್ಯಾಟಿಂಗ್ ಸಂಬಂಧಿತ ಟೈಪ್‌ಗಳು (Cell formatting related types)
 */

export type CellAlignment = "left" | "center" | "right";

export interface CellFormatting {
  bold?: boolean;
  italic?: boolean;
  align?: CellAlignment;
}

export const DEFAULT_FORMATTING: CellFormatting = {};

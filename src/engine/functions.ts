/**
 * ಅಂತರ್ನಿರ್ಮಿತ ಸೂತ್ರ ಕಾರ್ಯಗಳು (built-in formula functions).
 * SUM, AVERAGE, COUNT, MIN, MAX
 */

export type SpreadsheetFunction = (values: number[]) => number;

export const SPREADSHEET_FUNCTIONS: Record<string, SpreadsheetFunction> = {
  SUM: (values) => values.reduce((sum, n) => sum + n, 0),
  AVERAGE: (values) =>
    values.length === 0 ? 0 : values.reduce((sum, n) => sum + n, 0) / values.length,
  COUNT: (values) => values.length,
  MIN: (values) => (values.length === 0 ? 0 : Math.min(...values)),
  MAX: (values) => (values.length === 0 ? 0 : Math.max(...values)),
};

export function getFunctionImplementation(
  name: string,
): SpreadsheetFunction | undefined {
  return SPREADSHEET_FUNCTIONS[name.toUpperCase()];
}

export function isKnownFunction(name: string): boolean {
  return name.toUpperCase() in SPREADSHEET_FUNCTIONS;
}

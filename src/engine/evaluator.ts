/**
 * ಸೂತ್ರ ಮೌಲ್ಯಮಾಪನ ಎಂಜಿನ್ (formula evaluation engine).
 * ಟೋಕನೈಜ್ -> ಪಾರ್ಸ್ -> ಮೌಲ್ಯಮಾಪನ (tokenize -> parse -> evaluate) ಪೈಪ್‌ಲೈನ್.
 */

import { FormulaSyntaxError } from "./tokenizer";
import { parseFormula, extractCellDependencies, type ASTNode } from "./parser";
import { expandRange } from "./references";
import { getFunctionImplementation } from "./functions";
import { areAllRefsWithinGrid, type GridBounds } from "./validator";
import { isCellErrorValue, type CellErrorCode, type CellValue } from "../types/cell";

export interface EvaluationContext {
  /** ಇನ್ನೊಂದು ಕೋಶದ ಈಗಾಗಲೇ-ಮೌಲ್ಯಮಾಪನಗೊಂಡ ಮೌಲ್ಯವನ್ನು ಹಿಂತಿರುಗಿಸುತ್ತದೆ */
  getCellValue: (ref: string) => CellValue;
}

export interface FormulaComputation {
  value: CellValue;
  dependencies: string[];
}

function toNumber(value: CellValue): number | null {
  if (typeof value === "number") return value;
  if (value.trim() === "") return 0;
  const parsed = parseFloat(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function evaluateAST(node: ASTNode, ctx: EvaluationContext): CellValue {
  switch (node.type) {
    case "Number":
      return node.value;

    case "CellRef": {
      const raw = ctx.getCellValue(node.ref);
      if (isCellErrorValue(raw)) return raw;
      if (raw === "") return 0;
      const num = toNumber(raw);
      return num === null ? raw : num;
    }

    case "Range":
      // ಫಂಕ್ಷನ್ ಹೊರಗೆ ಬಳಸಿದ ವ್ಯಾಪ್ತಿ ಮಾನ್ಯವಲ್ಲ (a range used outside a function call is invalid)
      return "#ERROR";

    case "UnaryOp": {
      const value = evaluateAST(node.operand, ctx);
      if (isCellErrorValue(value)) return value;
      const num = toNumber(value);
      return num === null ? "#ERROR" : -num;
    }

    case "BinaryOp": {
      const left = evaluateAST(node.left, ctx);
      if (isCellErrorValue(left)) return left;
      const right = evaluateAST(node.right, ctx);
      if (isCellErrorValue(right)) return right;

      const l = toNumber(left);
      const r = toNumber(right);
      if (l === null || r === null) return "#ERROR";

      switch (node.operator) {
        case "+":
          return l + r;
        case "-":
          return l - r;
        case "*":
          return l * r;
        case "/":
          return r === 0 ? "#DIV/0" : l / r;
        default:
          return "#ERROR";
      }
    }

    case "FunctionCall": {
      const fn = getFunctionImplementation(node.name);
      if (!fn) return "#NAME";

      const values: number[] = [];
      for (const arg of node.args) {
        if (arg.type === "Range") {
          for (const ref of expandRange(arg.start, arg.end)) {
            const raw = ctx.getCellValue(ref);
            if (isCellErrorValue(raw)) return raw;
            const num = toNumber(raw);
            if (num !== null) values.push(num);
          }
        } else {
          const value = evaluateAST(arg, ctx);
          if (isCellErrorValue(value)) return value;
          const num = toNumber(value);
          if (num !== null) values.push(num);
        }
      }
      return fn(values);
    }

    default:
      return "#ERROR";
  }
}

/**
 * ಸೂತ್ರದಿಂದ (ಮೌಲ್ಯಮಾಪನ ಮಾಡದೆ) ಅವಲಂಬಿತ ಕೋಶಗಳನ್ನು ಮಾತ್ರ ಹೊರತೆಗೆಯುತ್ತದೆ.
 * ಸಿಂಟ್ಯಾಕ್ಸ್ ದೋಷವಿದ್ದರೆ null ಹಿಂತಿರುಗಿಸುತ್ತದೆ. ಗ್ರಿಡ್ ಮಿತಿಯ ವಿರುದ್ಧ ಇಲ್ಲಿ ಪರಿಶೀಲಿಸುವುದಿಲ್ಲ.
 */
export function extractFormulaDependencies(formula: string): string[] | null {
  const source = formula.startsWith("=") ? formula.slice(1) : formula;
  try {
    const ast = parseFormula(source);
    return extractCellDependencies(ast);
  } catch {
    return null;
  }
}

/**
 * ಪೂರ್ಣ ಸೂತ್ರವನ್ನು ಮೌಲ್ಯಮಾಪನ ಮಾಡುತ್ತದೆ ("=" ಸೇರಿ). ಅವಲಂಬನೆಗಳನ್ನೂ ಹಿಂತಿರುಗಿಸುತ್ತದೆ.
 */
export function computeFormula(
  formula: string,
  ctx: EvaluationContext,
  bounds: GridBounds,
): FormulaComputation {
  const source = formula.startsWith("=") ? formula.slice(1) : formula;

  try {
    const ast = parseFormula(source);
    const dependencies = extractCellDependencies(ast);

    if (!areAllRefsWithinGrid(dependencies, bounds)) {
      return { value: "#REF" as CellErrorCode, dependencies: [] };
    }

    const value = evaluateAST(ast, ctx);
    return { value, dependencies };
  } catch (error) {
    if (error instanceof FormulaSyntaxError) {
      return { value: "#ERROR" as CellErrorCode, dependencies: [] };
    }
    return { value: "#ERROR" as CellErrorCode, dependencies: [] };
  }
}

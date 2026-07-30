/**
 * ಪುನರಾವರ್ತಿತ-ಇಳಿಕೆ ಪಾರ್ಸರ್ (recursive-descent parser).
 * ಟೋಕನ್‌ಗಳಿಂದ AST (Abstract Syntax Tree) ನಿರ್ಮಿಸುತ್ತದೆ.
 *
 * ವ್ಯಾಕರಣ (grammar):
 *   expression := term (('+' | '-') term)*
 *   term       := unary (('*' | '/') unary)*
 *   unary      := '-' unary | primary
 *   primary    := NUMBER | CELL_REF [':' CELL_REF] | '(' expression ')' | IDENT '(' args ')'
 *   args       := expression (',' expression)*
 */

import { FormulaSyntaxError, tokenize, type Token, type TokenType } from "./tokenizer";
import { expandRange } from "./references";

export type BinaryOperator = "+" | "-" | "*" | "/";

export type ASTNode =
  | { type: "Number"; value: number }
  | { type: "CellRef"; ref: string }
  | { type: "Range"; start: string; end: string }
  | { type: "BinaryOp"; operator: BinaryOperator; left: ASTNode; right: ASTNode }
  | { type: "UnaryOp"; operator: "-"; operand: ASTNode }
  | { type: "FunctionCall"; name: string; args: ASTNode[] };

class ParserState {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  peek(): Token {
    return this.tokens[this.pos];
  }

  advance(): Token {
    return this.tokens[this.pos++];
  }

  expect(type: TokenType): Token {
    const tok = this.peek();
    if (tok.type !== type) {
      throw new FormulaSyntaxError(`ನಿರೀಕ್ಷಿಸಲಾಗಿತ್ತು ${type}, ಆದರೆ ಸಿಕ್ಕಿತು ${tok.type}`);
    }
    return this.advance();
  }
}

function parseExpression(state: ParserState): ASTNode {
  let node = parseTerm(state);
  while (state.peek().type === "PLUS" || state.peek().type === "MINUS") {
    const op = state.advance();
    const right = parseTerm(state);
    node = {
      type: "BinaryOp",
      operator: op.type === "PLUS" ? "+" : "-",
      left: node,
      right,
    };
  }
  return node;
}

function parseTerm(state: ParserState): ASTNode {
  let node = parseUnary(state);
  while (state.peek().type === "STAR" || state.peek().type === "SLASH") {
    const op = state.advance();
    const right = parseUnary(state);
    node = {
      type: "BinaryOp",
      operator: op.type === "STAR" ? "*" : "/",
      left: node,
      right,
    };
  }
  return node;
}

function parseUnary(state: ParserState): ASTNode {
  if (state.peek().type === "MINUS") {
    state.advance();
    return { type: "UnaryOp", operator: "-", operand: parseUnary(state) };
  }
  return parsePrimary(state);
}

function parsePrimary(state: ParserState): ASTNode {
  const tok = state.peek();

  if (tok.type === "NUMBER") {
    state.advance();
    return { type: "Number", value: parseFloat(tok.value) };
  }

  if (tok.type === "LPAREN") {
    state.advance();
    const expr = parseExpression(state);
    state.expect("RPAREN");
    return expr;
  }

  if (tok.type === "CELL_REF") {
    state.advance();
    if (state.peek().type === "COLON") {
      state.advance();
      const end = state.expect("CELL_REF");
      return { type: "Range", start: tok.value, end: end.value };
    }
    return { type: "CellRef", ref: tok.value };
  }

  if (tok.type === "IDENT") {
    state.advance();
    state.expect("LPAREN");
    const args: ASTNode[] = [];
    if (state.peek().type !== "RPAREN") {
      args.push(parseExpression(state));
      while (state.peek().type === "COMMA") {
        state.advance();
        args.push(parseExpression(state));
      }
    }
    state.expect("RPAREN");
    return { type: "FunctionCall", name: tok.value, args };
  }

  throw new FormulaSyntaxError(`ಅನಿರೀಕ್ಷಿತ ಟೋಕನ್: ${tok.type}`);
}

export function parseFormula(source: string): ASTNode {
  const tokens = tokenize(source);
  const state = new ParserState(tokens);
  const ast = parseExpression(state);
  if (state.peek().type !== "EOF") {
    throw new FormulaSyntaxError("ಸೂತ್ರದ ಕೊನೆಯಲ್ಲಿ ಹೆಚ್ಚುವರಿ ಪಠ್ಯ");
  }
  return ast;
}

/** AST ಯಿಂದ ಎಲ್ಲಾ ಉಲ್ಲೇಖಿತ ಕೋಶಗಳನ್ನು (ವ್ಯಾಪ್ತಿ ಸೇರಿ) ಸಂಗ್ರಹಿಸುತ್ತದೆ */
export function extractCellDependencies(node: ASTNode): string[] {
  const deps = new Set<string>();

  function walk(n: ASTNode): void {
    switch (n.type) {
      case "CellRef":
        deps.add(n.ref);
        break;
      case "Range":
        expandRange(n.start, n.end).forEach((ref) => deps.add(ref));
        break;
      case "BinaryOp":
        walk(n.left);
        walk(n.right);
        break;
      case "UnaryOp":
        walk(n.operand);
        break;
      case "FunctionCall":
        n.args.forEach(walk);
        break;
      default:
        break;
    }
  }

  walk(node);
  return Array.from(deps);
}

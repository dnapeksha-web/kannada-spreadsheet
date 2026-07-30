/**
 * ಸೂತ್ರ ಟೋಕನೈಜರ್ (formula tokenizer).
 * "=" ಚಿಹ್ನೆಯ ನಂತರದ ಪಠ್ಯವನ್ನು ಟೋಕನ್‌ಗಳ ಪಟ್ಟಿಯಾಗಿ ಪರಿವರ್ತಿಸುತ್ತದೆ.
 */

export type TokenType =
  | "NUMBER"
  | "PLUS"
  | "MINUS"
  | "STAR"
  | "SLASH"
  | "LPAREN"
  | "RPAREN"
  | "COMMA"
  | "COLON"
  | "CELL_REF"
  | "IDENT"
  | "EOF";

export interface Token {
  type: TokenType;
  value: string;
}

export class FormulaSyntaxError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FormulaSyntaxError";
  }
}

const SINGLE_CHAR_TOKENS: Record<string, TokenType> = {
  "+": "PLUS",
  "-": "MINUS",
  "*": "STAR",
  "/": "SLASH",
  "(": "LPAREN",
  ")": "RPAREN",
  ",": "COMMA",
  ":": "COLON",
};

function isDigit(ch: string): boolean {
  return ch >= "0" && ch <= "9";
}

function isLetter(ch: string): boolean {
  return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z");
}

export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  const s = source;
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch in SINGLE_CHAR_TOKENS) {
      tokens.push({ type: SINGLE_CHAR_TOKENS[ch], value: ch });
      i++;
      continue;
    }

    if (isDigit(ch) || (ch === "." && isDigit(s[i + 1] ?? ""))) {
      let j = i;
      let dotSeen = false;
      while (j < s.length && (isDigit(s[j]) || (s[j] === "." && !dotSeen))) {
        if (s[j] === ".") dotSeen = true;
        j++;
      }
      tokens.push({ type: "NUMBER", value: s.slice(i, j) });
      i = j;
      continue;
    }

    if (isLetter(ch)) {
      let j = i;
      while (j < s.length && isLetter(s[j])) j++;
      const letters = s.slice(i, j);

      // ಅಕ್ಷರಗಳ ನಂತರ ಅಂಕೆಗಳಿದ್ದರೆ ಇದು ಕೋಶ ಉಲ್ಲೇಖ (letters followed by digits => cell ref)
      if (j < s.length && isDigit(s[j])) {
        let k = j;
        while (k < s.length && isDigit(s[k])) k++;
        tokens.push({
          type: "CELL_REF",
          value: (letters + s.slice(j, k)).toUpperCase(),
        });
        i = k;
        continue;
      }

      tokens.push({ type: "IDENT", value: letters.toUpperCase() });
      i = j;
      continue;
    }

    throw new FormulaSyntaxError(`ಅನಿರೀಕ್ಷಿತ ಅಕ್ಷರ: ${ch}`);
  }

  tokens.push({ type: "EOF", value: "" });
  return tokens;
}

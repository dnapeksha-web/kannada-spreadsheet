# ಕನ್ನಡ ಸ್ಪ್ರೆಡ್‌ಶೀಟ್ (Kannada Spreadsheet)

ಸಂಪೂರ್ಣವಾಗಿ ಕನ್ನಡ ಭಾಷೆಯಲ್ಲಿ ಕೆಲಸ ಮಾಡುವ ಸ್ಪ್ರೆಡ್‌ಶೀಟ್ ಅಪ್ಲಿಕೇಶನ್ — React + TypeScript + Vite + TailwindCSS ಬಳಸಿ ನಿರ್ಮಿಸಲಾಗಿದೆ, ಒಂದು ನೈಜ ಸೂತ್ರ ಎಂಜಿನ್ (formula engine) ಸಮೇತ.

A fully Kannada-language spreadsheet web app built with React + TypeScript + Vite + TailwindCSS, powered by a real formula engine (parser, evaluator, dependency graph).

---

## Requirements

- **Node.js 18+** (Node 20 LTS recommended)
- **npm 9+** (comes with Node)

Check your versions:

```bash
node -v
npm -v
```

## How to run this project

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Then open the URL shown in the terminal (usually **http://localhost:5173**) in your browser.

### Other commands

```bash
# Type-check the whole project (strict TypeScript, no errors expected)
npm run typecheck

# Build a production bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```

That's it — no other setup, environment variables, or backend server is required. Everything (including autosave) runs entirely in the browser using `localStorage`.

---

## What's implemented

### Spreadsheet engine (`src/engine/`)
- **`tokenizer.ts`** — turns a formula string into tokens (numbers, operators, cell refs, function names, parentheses, commas, colons).
- **`parser.ts`** — a recursive-descent parser that turns tokens into an AST, respecting operator precedence (`*` `/` before `+` `-`) and parentheses.
- **`evaluator.ts`** — walks the AST and computes the result, resolving cell references and running functions.
- **`references.ts`** — converts between `A1`/`AA10`/`AZ25`-style refs and row/column indices, and expands ranges like `A1:A10`.
- **`functions.ts`** — `SUM`, `AVERAGE`, `COUNT`, `MIN`, `MAX`.
- **`dependencyGraph.ts`** — tracks which cells depend on which, detects circular references, and computes the correct recalculation order (topological sort) so that, e.g., changing `A1` automatically and correctly updates `B1`, `C1`, `D1`, etc. even in "diamond" dependency chains.
- **`validator.ts`** — checks that formula references stay inside the grid.

### Supported formulas
```
=1+2
=A1
=A1+B1
=A1-B1
=A1*B1
=A1/B1
=(A1+B1)*2
=SUM(A1:A10)
=AVERAGE(B1:B20)
=COUNT(C1:C50)
=MIN(A1:A10)
=MAX(A1:A10)
```

### Errors
| Code | Meaning |
|---|---|
| `#ERROR` | Malformed formula |
| `#DIV/0` | Division by zero |
| `#REF` | Reference outside the grid |
| `#NAME` | Unknown function name |
| `#CIRCULAR` | Circular reference (e.g. `A1=B1`, `B1=A1`) |

### Keyboard support
- Arrow keys — move selection
- `Enter` — move down / confirm edit
- `Tab` / `Shift+Tab` — move right / left
- `Escape` — cancel an in-progress edit
- Double-click a cell — edit it directly

### Formula bar vs. grid
The formula bar always shows the **raw formula** you typed (e.g. `=A1+B1`); the grid cell always shows the **evaluated result** (e.g. `30`).

### Saving & exporting
- **Autosave** — changes are saved to `localStorage` automatically a moment after you stop typing.
- **ಉಳಿಸಿ (Save)** — manual save button in the top bar.
- **CSV / JSON export** — download buttons in the top bar.

---

## Project structure

```
src/
  app/
    components/
      spreadsheet/
        Spreadsheet.tsx      # page-level component, wires everything together
        SpreadsheetGrid.tsx  # scrollable grid of cells
        SpreadsheetCell.tsx  # a single cell (view + inline edit)
        FormulaBar.tsx
        Toolbar.tsx           # bold/italic/align + SUM/AVERAGE/COUNT shortcuts
        MenuBar.tsx            # top green bar (name, save, export, home)
        StatusBar.tsx
        RowHeader.tsx
        ColumnHeader.tsx
      ui/                     # pre-existing shadcn/ui primitives (unchanged)
    pages/
      Home.tsx                # spreadsheet list / "new" page (unchanged UI)
      Spreadsheet.tsx          # thin re-export of components/spreadsheet/Spreadsheet
    routes.tsx
    App.tsx
  engine/
    parser.ts
    evaluator.ts
    tokenizer.ts
    references.ts
    dependencyGraph.ts
    functions.ts
    validator.ts
  hooks/
    useSpreadsheet.ts          # all spreadsheet state & business logic
    useKeyboard.ts              # keyboard navigation
  services/
    storage.ts                  # localStorage persistence
    exportCSV.ts
    exportJSON.ts
  types/
    cell.ts
    spreadsheet.ts
    formatting.ts
```

**Architecture note:** UI components only render — they contain no business logic. All spreadsheet logic (parsing, evaluating, dependency tracking, persistence) lives in `engine/`, `hooks/`, and `services/`. The visual design, layout, colors, spacing, fonts, icons, and all Kannada text are unchanged from the original design.

---

## Notes

- The grid is 30 rows × 26 columns (A–Z) by default; the reference engine itself supports multi-letter columns (`AA`, `AZ`, ...) for future expansion.
- Written in strict TypeScript with no `any` types anywhere in the engine, hooks, services, or types.

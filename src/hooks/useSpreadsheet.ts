/**
 * useSpreadsheet - ಸ್ಪ್ರೆಡ್‌ಶೀಟ್‌ನ ಎಲ್ಲಾ ಸ್ಥಿತಿ ಮತ್ತು ವ್ಯವಹಾರ ತರ್ಕವನ್ನು (state & business logic) ನಿರ್ವಹಿಸುತ್ತದೆ.
 * UI ಘಟಕಗಳು ಈ ಹುಕ್‌ನಿಂದ ಡೇಟಾ ಮತ್ತು ಕ್ರಿಯೆಗಳನ್ನು ಮಾತ್ರ ಪಡೆಯುತ್ತವೆ - ಯಾವುದೇ ವ್ಯವಹಾರ ತರ್ಕ UI ಒಳಗಿಲ್ಲ.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { DependencyGraph } from "../engine/dependencyGraph";
import { computeFormula, extractFormulaDependencies, type EvaluationContext } from "../engine/evaluator";
import { buildCellRef } from "../engine/references";
import { areAllRefsWithinGrid, type GridBounds } from "../engine/validator";
import { downloadCSV, generateCSV } from "../services/exportCSV";
import { buildExportPayload, downloadJSON } from "../services/exportJSON";
import { loadSpreadsheet, saveSpreadsheet } from "../services/storage";
import type { CellData, CellValue, CellsMap } from "../types/cell";
import { EMPTY_CELL } from "../types/cell";
import type { CellFormatting } from "../types/formatting";
import { GRID_COLS, GRID_ROWS } from "../types/spreadsheet";

const GRID_BOUNDS: GridBounds = { rows: GRID_ROWS, cols: GRID_COLS };
const DEFAULT_NAME = "ಹೊಸ ಸ್ಪ್ರೆಡ್‌ಶೀಟ್";
const AUTOSAVE_DELAY_MS = 800;

interface SpreadsheetState {
  cells: CellsMap;
  evaluated: Record<string, CellValue>;
}

function evaluateCell(
  cellId: string,
  cellsSnapshot: CellsMap,
  evaluatedSnapshot: Record<string, CellValue>,
): CellValue {
  const data = cellsSnapshot[cellId];
  if (!data || !data.value.startsWith("=")) {
    return data?.value ?? "";
  }

  const ctx: EvaluationContext = {
    getCellValue: (ref: string): CellValue => {
      const refData = cellsSnapshot[ref];
      if (!refData) return "";
      if (refData.value.startsWith("=")) {
        return evaluatedSnapshot[ref] ?? 0;
      }
      return refData.value;
    },
  };

  return computeFormula(data.value, ctx, GRID_BOUNDS).value;
}

function recalcSubgraph(
  startCell: string,
  cellsSnapshot: CellsMap,
  evaluatedDraft: Record<string, CellValue>,
  graph: DependencyGraph,
  forcedValue?: CellValue,
): void {
  const order = graph.getRecalculationOrder(startCell);
  for (const id of order) {
    if (id === startCell && forcedValue !== undefined) {
      evaluatedDraft[id] = forcedValue;
      continue;
    }
    evaluatedDraft[id] = evaluateCell(id, cellsSnapshot, evaluatedDraft);
  }
}

export function useSpreadsheet(spreadsheetId: string | undefined) {
  const [state, setState] = useState<SpreadsheetState>({ cells: {}, evaluated: {} });
  const [name, setName] = useState(DEFAULT_NAME);
  const [isEditingName, setIsEditingName] = useState(false);
  const [selectedCell, setSelectedCell] = useState("A1");
  const [formulaBarValue, setFormulaBarValue] = useState("");

  const dependencyGraphRef = useRef(new DependencyGraph());
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasLoadedRef = useRef(false);

  // ---- ಲೋಡಿಂಗ್ (loading) ----
  useEffect(() => {
    if (!spreadsheetId) return;

    const record = loadSpreadsheet(spreadsheetId);
    const graph = new DependencyGraph();
    dependencyGraphRef.current = graph;

    const cells = record?.cells ?? {};
    const evaluated: Record<string, CellValue> = {};

    // ಮೊದಲು ಎಲ್ಲಾ ಸೂತ್ರ ಕೋಶಗಳಿಗೆ ಅವಲಂಬನೆಗಳನ್ನು ನಿರ್ಮಿಸಿ
    const formulaCellIds: string[] = [];
    for (const [cellId, data] of Object.entries(cells)) {
      if (!data.value.startsWith("=")) continue;
      formulaCellIds.push(cellId);
      const deps = extractFormulaDependencies(data.value);
      if (deps === null) {
        evaluated[cellId] = "#ERROR";
        continue;
      }
      if (!areAllRefsWithinGrid(deps, GRID_BOUNDS)) {
        evaluated[cellId] = "#REF";
        continue;
      }
      if (graph.wouldCreateCycle(cellId, deps)) {
        evaluated[cellId] = "#CIRCULAR";
        continue;
      }
      graph.setDependencies(cellId, deps);
    }

    // ನಂತರ ಪ್ರತಿ ಸೂತ್ರ ಕೋಶವನ್ನು ಸರಿಯಾದ ಅವಲಂಬನೆ ಕ್ರಮದಲ್ಲಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಿ
    for (const cellId of formulaCellIds) {
      if (cellId in evaluated) continue; // ಈಗಾಗಲೇ ದೋಷ ಗುರುತಿಸಲಾಗಿದೆ (out-of-grid / cycle / syntax)
      const order = graph.getRecalculationOrder(cellId);
      for (const id of order) {
        evaluated[id] = evaluateCell(id, cells, evaluated);
      }
    }

    setState({ cells, evaluated });
    setName(record?.name ?? DEFAULT_NAME);
    setSelectedCell("A1");
    setFormulaBarValue(cells["A1"]?.value ?? "");
    hasLoadedRef.current = true;
  }, [spreadsheetId]);

  // ---- ಸ್ವಯಂ ಉಳಿತಾಯ (autosave) ----
  useEffect(() => {
    if (!spreadsheetId || !hasLoadedRef.current) return;

    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = setTimeout(() => {
      saveSpreadsheet({
        id: spreadsheetId,
        name,
        cells: state.cells,
        lastModified: Date.now(),
      });
    }, AUTOSAVE_DELAY_MS);

    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    };
  }, [spreadsheetId, name, state.cells]);

  const getCellData = useCallback(
    (cellId: string): CellData => state.cells[cellId] ?? EMPTY_CELL,
    [state.cells],
  );

  const getDisplayValue = useCallback(
    (cellId: string): string => {
      const data = state.cells[cellId];
      if (!data || data.value === "") return "";
      if (!data.value.startsWith("=")) return data.value;
      const evaluatedValue = state.evaluated[cellId];
      return evaluatedValue === undefined ? "" : String(evaluatedValue);
    },
    [state.cells, state.evaluated],
  );

  const updateCellValue = useCallback((cellId: string, rawValue: string) => {
    setState((prev) => {
      const nextCells: CellsMap = {
        ...prev.cells,
        [cellId]: {
          value: rawValue,
          formatting: prev.cells[cellId]?.formatting ?? {},
        },
      };

      const graph = dependencyGraphRef.current;
      const nextEvaluated: Record<string, CellValue> = { ...prev.evaluated };
      let forcedValue: CellValue | undefined;

      if (rawValue.startsWith("=")) {
        const deps = extractFormulaDependencies(rawValue);
        if (deps === null) {
          graph.clearDependencies(cellId);
          forcedValue = "#ERROR";
        } else if (!areAllRefsWithinGrid(deps, GRID_BOUNDS)) {
          graph.clearDependencies(cellId);
          forcedValue = "#REF";
        } else if (graph.wouldCreateCycle(cellId, deps)) {
          graph.clearDependencies(cellId);
          forcedValue = "#CIRCULAR";
        } else {
          graph.setDependencies(cellId, deps);
        }
      } else {
        graph.clearDependencies(cellId);
        delete nextEvaluated[cellId];
      }

      recalcSubgraph(cellId, nextCells, nextEvaluated, graph, forcedValue);

      return { cells: nextCells, evaluated: nextEvaluated };
    });
  }, []);

  const updateCellFormatting = useCallback(
    (cellId: string, formatting: Partial<CellFormatting>) => {
      setState((prev) => ({
        ...prev,
        cells: {
          ...prev.cells,
          [cellId]: {
            value: prev.cells[cellId]?.value ?? "",
            formatting: { ...prev.cells[cellId]?.formatting, ...formatting },
          },
        },
      }));
    },
    [],
  );

  const selectCell = useCallback(
    (cellId: string) => {
      setSelectedCell(cellId);
      setFormulaBarValue(getCellData(cellId).value);
    },
    [getCellData],
  );

  const handleFormulaBarChange = useCallback(
    (value: string) => {
      setFormulaBarValue(value);
      updateCellValue(selectedCell, value);
    },
    [selectedCell, updateCellValue],
  );

  const toggleBold = useCallback(() => {
    const current = getCellData(selectedCell).formatting.bold;
    updateCellFormatting(selectedCell, { bold: !current });
  }, [getCellData, selectedCell, updateCellFormatting]);

  const toggleItalic = useCallback(() => {
    const current = getCellData(selectedCell).formatting.italic;
    updateCellFormatting(selectedCell, { italic: !current });
  }, [getCellData, selectedCell, updateCellFormatting]);

  const setAlignment = useCallback(
    (align: CellFormatting["align"]) => {
      updateCellFormatting(selectedCell, { align });
    },
    [selectedCell, updateCellFormatting],
  );

  const wrapSelectionInFunction = useCallback(
    (fnName: string) => {
      handleFormulaBarChange(`=${fnName}(${formulaBarValue})`);
    },
    [formulaBarValue, handleFormulaBarChange],
  );

  const saveNow = useCallback(() => {
    if (!spreadsheetId) return;
    saveSpreadsheet({
      id: spreadsheetId,
      name,
      cells: state.cells,
      lastModified: Date.now(),
    });
    toast.success("ಸ್ಪ್ರೆಡ್‌ಶೀಟ್ ಉಳಿಸಲಾಗಿದೆ!");
  }, [spreadsheetId, name, state.cells]);

  const exportCSVFile = useCallback(() => {
    const csv = generateCSV(GRID_ROWS, GRID_COLS, getDisplayValue);
    downloadCSV(name, csv);
    toast.success("CSV ಡೌನ್‌ಲೋಡ್ ಮಾಡಲಾಗಿದೆ!");
  }, [getDisplayValue, name]);

  const exportJSONFile = useCallback(() => {
    const payload = buildExportPayload(name, state.cells);
    downloadJSON(name, payload);
    toast.success("JSON ಡೌನ್‌ಲೋಡ್ ಮಾಡಲಾಗಿದೆ!");
  }, [name, state.cells]);

  const selectedCellData = useMemo(() => getCellData(selectedCell), [getCellData, selectedCell]);

  return {
    rows: GRID_ROWS,
    cols: GRID_COLS,
    name,
    setName,
    isEditingName,
    setIsEditingName,
    selectedCell,
    selectCell,
    formulaBarValue,
    handleFormulaBarChange,
    getCellData,
    getDisplayValue,
    updateCellValue,
    selectedCellData,
    toggleBold,
    toggleItalic,
    setAlignment,
    wrapSelectionInFunction,
    saveNow,
    exportCSVFile,
    exportJSONFile,
    buildCellRef,
  };
}

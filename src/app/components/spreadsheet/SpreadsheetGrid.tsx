import { buildCellRef } from "../../../engine/references";
import type { CellData } from "../../../types/cell";
import { ColumnHeader } from "./ColumnHeader";
import { RowHeader } from "./RowHeader";
import { SpreadsheetCell } from "./SpreadsheetCell";

interface SpreadsheetGridProps {
  rows: number;
  cols: number;
  selectedCell: string;
  onSelectCell: (cellId: string) => void;
  onChangeCell: (cellId: string, value: string) => void;
  getCellData: (cellId: string) => CellData;
  getDisplayValue: (cellId: string) => string;
  onKeyDown: (event: React.KeyboardEvent) => void;
}

export function SpreadsheetGrid({
  rows,
  cols,
  selectedCell,
  onSelectCell,
  onChangeCell,
  getCellData,
  getDisplayValue,
  onKeyDown,
}: SpreadsheetGridProps) {
  return (
    <div className="flex-1 overflow-auto" onKeyDown={onKeyDown} tabIndex={0}>
      <div className="inline-block min-w-full">
        <ColumnHeader cols={cols} />

        {Array.from({ length: rows }).map((_, row) => (
          <div key={row} className="flex">
            <RowHeader rowNumber={row + 1} />
            {Array.from({ length: cols }).map((_, col) => {
              const cellId = buildCellRef(col, row);
              const cellData = getCellData(cellId);
              return (
                <div key={col} className="w-24 shrink-0">
                  <SpreadsheetCell
                    rawValue={cellData.value}
                    displayValue={getDisplayValue(cellId)}
                    isSelected={selectedCell === cellId}
                    onSelect={() => onSelectCell(cellId)}
                    onChange={(value) => onChangeCell(cellId, value)}
                    formatting={cellData.formatting}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

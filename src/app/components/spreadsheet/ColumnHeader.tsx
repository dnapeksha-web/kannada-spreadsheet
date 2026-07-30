import { columnIndexToLetter } from "../../../engine/references";

interface ColumnHeaderProps {
  cols: number;
}

export function ColumnHeader({ cols }: ColumnHeaderProps) {
  return (
    <div className="flex sticky top-0 z-20">
      <div className="w-12 h-8 bg-gray-200 border-r border-b border-gray-400 flex items-center justify-center text-xs font-semibold shrink-0"></div>
      {Array.from({ length: cols }).map((_, col) => (
        <div
          key={col}
          className="w-24 h-8 bg-gray-200 border-r border-b border-gray-400 flex items-center justify-center text-xs font-semibold shrink-0"
        >
          {columnIndexToLetter(col)}
        </div>
      ))}
    </div>
  );
}

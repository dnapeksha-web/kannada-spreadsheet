interface RowHeaderProps {
  rowNumber: number;
}

export function RowHeader({ rowNumber }: RowHeaderProps) {
  return (
    <div className="w-12 h-8 bg-gray-200 border-r border-b border-gray-400 flex items-center justify-center text-xs font-semibold shrink-0">
      {rowNumber}
    </div>
  );
}

interface FormulaBarProps {
  selectedCell: string;
  value: string;
  onChange: (value: string) => void;
}

export function FormulaBar({ selectedCell, value, onChange }: FormulaBarProps) {
  return (
    <div className="bg-gray-100 border-b border-gray-300 px-4 py-2 flex items-center gap-2">
      <span className="font-semibold text-sm min-w-[60px]">{selectedCell}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 px-3 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="ಸೂತ್ರ ಅಥವಾ ಮೌಲ್ಯವನ್ನು ನಮೂದಿಸಿ..."
      />
    </div>
  );
}

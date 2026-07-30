interface StatusBarProps {
  rows: number;
  cols: number;
}

export function StatusBar({ rows, cols }: StatusBarProps) {
  return (
    <div className="bg-gray-200 border-t border-gray-300 px-4 py-1 flex items-center justify-between text-xs">
      <div className="flex gap-4">
        <span>ಸಿದ್ಧ</span>
      </div>
      <div className="flex gap-4">
        <span>ಸಾಲುಗಳು: {rows}</span>
        <span>ಕಾಲಂಗಳು: {cols}</span>
      </div>
    </div>
  );
}

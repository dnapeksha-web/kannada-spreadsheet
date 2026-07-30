import { useEffect, useRef, useState } from "react";
import type { CellFormatting } from "../../../types/formatting";

interface SpreadsheetCellProps {
  rawValue: string;
  displayValue: string;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (value: string) => void;
  formatting: CellFormatting;
}

export function SpreadsheetCell({
  rawValue,
  displayValue,
  isSelected,
  onSelect,
  onChange,
  formatting,
}: SpreadsheetCellProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(rawValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditValue(rawValue);
  }, [rawValue]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const commitEdit = () => {
    setIsEditing(false);
    onChange(editValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitEdit();
    } else if (e.key === "Escape") {
      setEditValue(rawValue);
      setIsEditing(false);
    } else if (e.key === "Tab") {
      commitEdit();
    }
  };

  return (
    <div
      className={`
        relative h-8 border-r border-b border-gray-300 bg-white cursor-cell
        ${isSelected ? "ring-2 ring-blue-500 z-10" : ""}
      `}
      onClick={onSelect}
      onDoubleClick={handleDoubleClick}
    >
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
          className="w-full h-full px-1 outline-none"
          style={{
            fontWeight: formatting.bold ? "bold" : "normal",
            fontStyle: formatting.italic ? "italic" : "normal",
            textAlign: formatting.align || "left",
          }}
        />
      ) : (
        <div
          className="w-full h-full px-1 overflow-hidden text-ellipsis whitespace-nowrap text-sm flex items-center"
          style={{
            fontWeight: formatting.bold ? "bold" : "normal",
            fontStyle: formatting.italic ? "italic" : "normal",
            textAlign: formatting.align || "left",
            justifyContent:
              formatting.align === "center"
                ? "center"
                : formatting.align === "right"
                  ? "flex-end"
                  : "flex-start",
          }}
        >
          {displayValue}
        </div>
      )}
    </div>
  );
}

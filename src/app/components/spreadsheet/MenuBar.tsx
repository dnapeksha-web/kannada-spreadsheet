import { Edit3, FileDown, Home, Save } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

interface MenuBarProps {
  name: string;
  onNameChange: (name: string) => void;
  isEditingName: boolean;
  onStartEditName: () => void;
  onStopEditName: () => void;
  selectedCell: string;
  onNavigateHome: () => void;
  onSave: () => void;
  onExportCSV: () => void;
  onExportJSON: () => void;
}

export function MenuBar({
  name,
  onNameChange,
  isEditingName,
  onStartEditName,
  onStopEditName,
  selectedCell,
  onNavigateHome,
  onSave,
  onExportCSV,
  onExportJSON,
}: MenuBarProps) {
  return (
    <div className="bg-green-700 text-white px-4 py-2 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:bg-green-600"
          onClick={onNavigateHome}
        >
          <Home className="w-4 h-4 mr-1" />
          ಮುಖಪುಟ
        </Button>

        <div className="flex items-center gap-2">
          {isEditingName ? (
            <Input
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              onBlur={onStopEditName}
              onKeyDown={(e) => {
                if (e.key === "Enter") onStopEditName();
              }}
              className="h-8 w-64 bg-white text-gray-900"
              autoFocus
            />
          ) : (
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg">{name}</h1>
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-green-600 h-6 w-6 p-0"
                onClick={onStartEditName}
              >
                <Edit3 className="w-3 h-3" />
              </Button>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-green-600"
            onClick={onSave}
          >
            <Save className="w-4 h-4 mr-1" />
            ಉಳಿಸಿ
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-green-600"
            onClick={onExportCSV}
          >
            <FileDown className="w-4 h-4 mr-1" />
            CSV
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-green-600"
            onClick={onExportJSON}
          >
            <FileDown className="w-4 h-4 mr-1" />
            JSON
          </Button>
        </div>
      </div>
      <div className="text-sm">ಕೋಶ: {selectedCell}</div>
    </div>
  );
}

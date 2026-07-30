import { AlignCenter, AlignLeft, AlignRight, Bold, Calculator, Italic } from "lucide-react";
import { Button } from "../ui/button";
import type { CellFormatting } from "../../../types/formatting";

interface ToolbarProps {
  formatting: CellFormatting;
  onToggleBold: () => void;
  onToggleItalic: () => void;
  onSetAlignment: (align: CellFormatting["align"]) => void;
  onInsertFunction: (fnName: string) => void;
}

export function Toolbar({
  formatting,
  onToggleBold,
  onToggleItalic,
  onSetAlignment,
  onInsertFunction,
}: ToolbarProps) {
  return (
    <div className="bg-white border-b border-gray-300 px-4 py-2">
      <div className="flex items-center gap-4">
        {/* Formatting Tools */}
        <div className="flex gap-1 border-r pr-4">
          <Button
            variant={formatting.bold ? "default" : "outline"}
            size="sm"
            onClick={onToggleBold}
            title="ದಪ್ಪ"
          >
            <Bold className="w-4 h-4" />
          </Button>
          <Button
            variant={formatting.italic ? "default" : "outline"}
            size="sm"
            onClick={onToggleItalic}
            title="ಇಟಾಲಿಕ್"
          >
            <Italic className="w-4 h-4" />
          </Button>
        </div>

        {/* Alignment */}
        <div className="flex gap-1 border-r pr-4">
          <Button
            variant={formatting.align === "left" ? "default" : "outline"}
            size="sm"
            onClick={() => onSetAlignment("left")}
            title="ಎಡ ಜೋಡಣೆ"
          >
            <AlignLeft className="w-4 h-4" />
          </Button>
          <Button
            variant={formatting.align === "center" ? "default" : "outline"}
            size="sm"
            onClick={() => onSetAlignment("center")}
            title="ಮಧ್ಯ ಜೋಡಣೆ"
          >
            <AlignCenter className="w-4 h-4" />
          </Button>
          <Button
            variant={formatting.align === "right" ? "default" : "outline"}
            size="sm"
            onClick={() => onSetAlignment("right")}
            title="ಬಲ ಜೋಡಣೆ"
          >
            <AlignRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Functions */}
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onInsertFunction("SUM")}
            title="ಮೊತ್ತ"
          >
            <Calculator className="w-4 h-4 mr-1" />
            ಮೊತ್ತ
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onInsertFunction("AVERAGE")}
            title="ಸರಾಸರಿ"
          >
            ಸರಾಸರಿ
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onInsertFunction("COUNT")}
            title="ಎಣಿಕೆ"
          >
            ಎಣಿಕೆ
          </Button>
        </div>
      </div>
    </div>
  );
}

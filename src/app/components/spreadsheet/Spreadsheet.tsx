import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useKeyboard } from "../../../hooks/useKeyboard";
import { useSpreadsheet } from "../../../hooks/useSpreadsheet";
import { FormulaBar } from "./FormulaBar";
import { MenuBar } from "./MenuBar";
import { SpreadsheetGrid } from "./SpreadsheetGrid";
import { StatusBar } from "./StatusBar";
import { Toolbar } from "./Toolbar";

export function Spreadsheet() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isEditingName, setIsEditingName] = useState(false);

  const sheet = useSpreadsheet(id);

  const { handleKeyDown } = useKeyboard({
    rows: sheet.rows,
    cols: sheet.cols,
    selectedCell: sheet.selectedCell,
    onSelect: sheet.selectCell,
  });

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <MenuBar
        name={sheet.name}
        onNameChange={sheet.setName}
        isEditingName={isEditingName}
        onStartEditName={() => setIsEditingName(true)}
        onStopEditName={() => setIsEditingName(false)}
        selectedCell={sheet.selectedCell}
        onNavigateHome={() => navigate("/")}
        onSave={sheet.saveNow}
        onExportCSV={sheet.exportCSVFile}
        onExportJSON={sheet.exportJSONFile}
      />

      <Toolbar
        formatting={sheet.selectedCellData.formatting}
        onToggleBold={sheet.toggleBold}
        onToggleItalic={sheet.toggleItalic}
        onSetAlignment={sheet.setAlignment}
        onInsertFunction={sheet.wrapSelectionInFunction}
      />

      <FormulaBar
        selectedCell={sheet.selectedCell}
        value={sheet.formulaBarValue}
        onChange={sheet.handleFormulaBarChange}
      />

      <SpreadsheetGrid
        rows={sheet.rows}
        cols={sheet.cols}
        selectedCell={sheet.selectedCell}
        onSelectCell={sheet.selectCell}
        onChangeCell={sheet.updateCellValue}
        getCellData={sheet.getCellData}
        getDisplayValue={sheet.getDisplayValue}
        onKeyDown={handleKeyDown}
      />

      <StatusBar rows={sheet.rows} cols={sheet.cols} />
    </div>
  );
}

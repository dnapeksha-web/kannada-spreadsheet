import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { FileSpreadsheet, Plus, Search, Home as HomeIcon, FolderOpen, User, Settings, Star, Users, ChevronDown, Upload, X } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { toast } from 'sonner';
import type { CellsMap } from '../../types/cell';
import type { SpreadsheetListItem } from '../../types/spreadsheet';
import { loadSpreadsheetList, saveSpreadsheet, clearAllData } from '../../services/storage';

type FilterType = 'recent' | 'favorites' | 'shared';

interface ImportedSpreadsheetPayload {
  name?: string;
  cells?: CellsMap;
}

export function Home() {
  const navigate = useNavigate();
  const [savedSpreadsheets, setSavedSpreadsheets] = useState<SpreadsheetListItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAccountDialog, setShowAccountDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showOpenDialog, setShowOpenDialog] = useState(false);
  const [showTemplatesDialog, setShowTemplatesDialog] = useState(false);
  const [showPremiumDialog, setShowPremiumDialog] = useState(false);

  useEffect(() => {
    loadSavedSpreadsheets();
  }, []);

  const loadSavedSpreadsheets = () => {
    setSavedSpreadsheets(loadSpreadsheetList());
  };

  const createNewSpreadsheet = () => {
    const id = Date.now().toString();
    navigate(`/spreadsheet/${id}`);
  };

  const openSpreadsheet = (id: string) => {
    navigate(`/spreadsheet/${id}`);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content) as ImportedSpreadsheetPayload;

        const id = Date.now().toString();
        saveSpreadsheet({
          id,
          name: data.name || file.name.replace('.json', ''),
          cells: data.cells || {},
          lastModified: Date.now(),
        });

        loadSavedSpreadsheets();
        setShowOpenDialog(false);
        toast.success('ಕಡತವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ತೆರೆಯಲಾಗಿದೆ!');
      } catch {
        toast.error('ಕಡತವನ್ನು ತೆರೆಯುವಲ್ಲಿ ದೋಷ!');
      }
    };
    reader.readAsText(file);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return `ಇಂದು ${date.toLocaleTimeString('kn-IN', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return 'ನಿನ್ನೆ';
    } else if (diffDays < 7) {
      return `${diffDays} ದಿನಗಳ ಹಿಂದೆ`;
    } else {
      return date.toLocaleDateString('kn-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'ಶುಭೋದಯ';
    if (hour < 17) return 'ಶುಭ ಮಧ್ಯಾಹ್ನ';
    return 'ಶುಭ ಸಂಜೆ';
  };

  const filteredSpreadsheets = savedSpreadsheets.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-screen flex bg-gray-50">
      {/* Sidebar */}
      <div className="w-16 bg-gray-100 border-r border-gray-300 flex flex-col items-center py-4 gap-6">
        <button 
          onClick={() => {
            loadSavedSpreadsheets();
            toast.success('ರಿಫ್ರೆಶ್ ಮಾಡಲಾಗಿದೆ!');
          }}
          className="flex flex-col items-center gap-1 text-blue-600 hover:bg-gray-200 p-2 rounded"
        >
          <HomeIcon className="w-5 h-5" />
          <span className="text-xs">ಮುಖಪುಟ</span>
        </button>
        <button 
          onClick={createNewSpreadsheet}
          className="flex flex-col items-center gap-1 text-gray-600 hover:bg-gray-200 p-2 rounded"
        >
          <FileSpreadsheet className="w-5 h-5" />
          <span className="text-xs">ಹೊಸದು</span>
        </button>
        <button 
          onClick={() => setShowOpenDialog(true)}
          className="flex flex-col items-center gap-1 text-gray-600 hover:bg-gray-200 p-2 rounded"
        >
          <FolderOpen className="w-5 h-5" />
          <span className="text-xs">ತೆರೆಯಿರಿ</span>
        </button>
        
        <div className="flex-1"></div>
        
        <button 
          onClick={() => setShowAccountDialog(true)}
          className="flex flex-col items-center gap-1 text-gray-600 hover:bg-gray-200 p-2 rounded"
        >
          <User className="w-5 h-5" />
          <span className="text-xs">ಖಾತೆ</span>
        </button>
        <button 
          onClick={() => setShowSettingsDialog(true)}
          className="flex flex-col items-center gap-1 text-gray-600 hover:bg-gray-200 p-2 rounded"
        >
          <Settings className="w-5 h-5" />
          <span className="text-xs">ಆಯ್ಕೆಗಳು</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-8 py-8">
          {/* Greeting */}
          <h1 className="text-3xl font-light text-gray-800 mb-8">{getGreeting()}</h1>

          {/* New Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ChevronDown className="w-5 h-5 text-gray-600" />
                <h2 className="text-xl font-semibold text-gray-800">ಹೊಸದು</h2>
              </div>
              <button 
                onClick={() => setShowTemplatesDialog(true)}
                className="text-sm text-blue-600 hover:underline flex items-center gap-1"
              >
                ಹೆಚ್ಚಿನ ಟೆಂಪ್ಲೇಟ್‌ಗಳು →
              </button>
            </div>

            <div className="flex gap-6 overflow-x-auto pb-4">
              {/* Blank Workbook */}
              <button
                onClick={createNewSpreadsheet}
                className="flex-shrink-0 group"
              >
                <div className="w-40 h-48 border-2 border-gray-300 rounded hover:border-blue-500 hover:shadow-lg transition-all bg-white mb-2 flex flex-col items-center justify-center">
                  <div className="w-20 h-24 border border-gray-300 rounded-sm bg-white mb-2 relative">
                    <div className="absolute top-2 left-2 right-2">
                      <div className="h-0.5 bg-green-600 mb-1"></div>
                      <div className="grid grid-cols-3 gap-1">
                        {[...Array(9)].map((_, i) => (
                          <div key={i} className="h-2 border border-gray-200"></div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Plus className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-sm text-gray-700 text-center">ಖಾಲಿ ಕಾರ್ಯಪುಸ್ತಕ</p>
              </button>

              {/* Premium Template */}
              <button 
                onClick={() => setShowPremiumDialog(true)}
                className="flex-shrink-0"
              >
                <div className="w-40 h-48 border-2 border-gray-300 rounded bg-gradient-to-br from-blue-100 to-purple-100 mb-2 flex items-center justify-center relative overflow-hidden hover:border-purple-500 hover:shadow-lg transition-all">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <FileSpreadsheet className="w-16 h-16 text-blue-600 opacity-20" />
                  </div>
                  <div className="relative z-10 text-center">
                    <Star className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-gray-700">ಪ್ರೀಮಿಯಂ</p>
                  </div>
                </div>
                <p className="text-sm text-gray-700 text-center">ಪ್ರೀಮಿಯಂ ಟೆಂಪ್ಲೇಟ್‌ಗಳನ್ನು ಅನ್‌ಲಾಕ್ ಮಾಡಿ</p>
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-3 mb-6 border-b border-gray-200">
            <button
              onClick={() => setActiveFilter('recent')}
              className={`px-4 py-2 font-medium transition-colors relative ${
                activeFilter === 'recent' 
                  ? 'text-green-700' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              ಇತ್ತೀಚಿನವು
              {activeFilter === 'recent' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-700"></div>
              )}
            </button>
            <button
              onClick={() => setActiveFilter('favorites')}
              className={`px-4 py-2 font-medium transition-colors relative ${
                activeFilter === 'favorites' 
                  ? 'text-green-700' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              ಮೆಚ್ಚಿನವು
              {activeFilter === 'favorites' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-700"></div>
              )}
            </button>
            <button
              onClick={() => setActiveFilter('shared')}
              className={`px-4 py-2 font-medium transition-colors relative ${
                activeFilter === 'shared' 
                  ? 'text-green-700' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              ನನ್ನೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳಲಾಗಿದೆ
              {activeFilter === 'shared' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-700"></div>
              )}
            </button>
          </div>

          {/* Files List */}
          <div className="flex gap-8">
            {/* Left side - File list */}
            <div className="flex-1">
              {filteredSpreadsheets.length === 0 ? (
                <div className="text-center py-16">
                  <FileSpreadsheet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">
                    ಯಾವುದೇ ಕಡತಗಳಿಲ್ಲ
                  </h3>
                  <p className="text-gray-500 mb-6">ಪ್ರಾರಂಭಿಸಲು ಹೊಸ ಕಾರ್ಯಪುಸ್ತಕವನ್ನು ರಚಿಸಿ</p>
                  <Button onClick={createNewSpreadsheet} className="bg-green-600 hover:bg-green-700">
                    <Plus className="w-4 h-4 mr-2" />
                    ಹೊಸ ಕಾರ್ಯಪುಸ್ತಕ
                  </Button>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredSpreadsheets.map((spreadsheet) => (
                    <button
                      key={spreadsheet.id}
                      onClick={() => openSpreadsheet(spreadsheet.id)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 rounded transition-colors text-left group"
                    >
                      <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center shrink-0">
                        <FileSpreadsheet className="w-5 h-5 text-green-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-800 truncate group-hover:text-blue-600">
                          {spreadsheet.name}
                        </div>
                      </div>
                      <div className="text-sm text-gray-500 shrink-0">
                        {formatDate(spreadsheet.lastModified)}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right side - Search */}
            <div className="w-80">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="ಹುಡುಕಿ"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white border-gray-300"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Account Dialog */}
      <Dialog open={showAccountDialog} onOpenChange={setShowAccountDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ಖಾತೆ ಮಾಹಿತಿ</DialogTitle>
            <DialogDescription>
              ನಿಮ್ಮ ಖಾತೆಯ ವಿವರಗಳು ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳು
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                ಬ
              </div>
              <div>
                <h3 className="font-semibold text-lg">ಬಳಕೆದಾರ</h3>
                <p className="text-sm text-gray-500">user@example.com</p>
              </div>
            </div>
            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">ಸಂಗ್ರಹಣೆ</h4>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">ಬಳಸಲಾಗಿದೆ</span>
                <span className="text-sm font-medium">{savedSpreadsheets.length} ಕಡತಗಳು</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{ width: `${Math.min((savedSpreadsheets.length / 10) * 100, 100)}%` }}></div>
              </div>
            </div>
            <div className="border-t pt-4 space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <User className="w-4 h-4 mr-2" />
                ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ
              </Button>
              <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700">
                ಸೈನ್ ಔಟ್
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ಆಯ್ಕೆಗಳು</DialogTitle>
            <DialogDescription>
              ನಿಮ್ಮ ಅಪ್ಲಿಕೇಶನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ನಿರ್ವಹಿಸಿ
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <h4 className="font-medium">ಸಾಮಾನ್ಯ</h4>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm">ಭಾಷೆ</span>
                <span className="text-sm font-medium text-gray-600">ಕನ್ನಡ</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm">ಥೀಮ್</span>
                <span className="text-sm font-medium text-gray-600">ಲೈಟ್</span>
              </div>
            </div>
            <div className="border-t pt-4 space-y-2">
              <h4 className="font-medium">ಸ್ಪ್ರೆಡ್‌ಶೀಟ್</h4>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm">ಡೀಫಾಲ್ಟ್ ಸಾಲುಗಳು</span>
                <span className="text-sm font-medium text-gray-600">30</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm">ಡೀಫಾಲ್ಟ್ ಕಾಲಂಗಳು</span>
                <span className="text-sm font-medium text-gray-600">26</span>
              </div>
            </div>
            <div className="border-t pt-4">
              <Button 
                onClick={() => {
                  clearAllData();
                  setSavedSpreadsheets([]);
                  setShowSettingsDialog(false);
                  toast.success('ಎಲ್ಲಾ ಡೇಟಾವನ್ನು ತೆರವುಗೊಳಿಸಲಾಗಿದೆ!');
                }}
                variant="outline" 
                className="w-full text-red-600 hover:text-red-700"
              >
                ಎಲ್ಲಾ ಡೇಟಾವನ್ನು ಅಳಿಸಿ
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Open Dialog */}
      <Dialog open={showOpenDialog} onOpenChange={setShowOpenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ಕಡತವನ್ನು ತೆರೆಯಿರಿ</DialogTitle>
            <DialogDescription>
              JSON ಫಾರ್ಮ್ಯಾಟ್‌ನಲ್ಲಿ ಸ್ಪ್ರೆಡ್‌ಶೀಟ್ ಅನ್ನು ಆಮದು ಮಾಡಿಕೊಳ್ಳಿ
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-500 transition-colors">
              <input
                type="file"
                id="file-upload"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-700 mb-1">
                  ಕಡತವನ್ನು ಆಯ್ಕೆ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ
                </p>
                <p className="text-xs text-gray-500">
                  JSON ಫೈಲ್‌ಗಳು ಮಾತ್ರ
                </p>
              </label>
            </div>
            <div className="border-t pt-4">
              <h4 className="font-medium mb-2 text-sm">ಇತ್ತೀಚಿನ ಕಡತಗಳು</h4>
              {savedSpreadsheets.slice(0, 3).map((spreadsheet) => (
                <button
                  key={spreadsheet.id}
                  onClick={() => {
                    openSpreadsheet(spreadsheet.id);
                    setShowOpenDialog(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-100 rounded transition-colors text-left"
                >
                  <FileSpreadsheet className="w-5 h-5 text-green-700" />
                  <span className="text-sm flex-1 truncate">{spreadsheet.name}</span>
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Templates Dialog */}
      <Dialog open={showTemplatesDialog} onOpenChange={setShowTemplatesDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>ಟೆಂಪ್ಲೇಟ್‌ಗಳು</DialogTitle>
            <DialogDescription>
              ನಿಮ್ಮ ಕೆಲಸವನ್ನು ಪ್ರಾರಂಭಿಸಲು ಟೆಂಪ್ಲೇಟ್ ಆಯ್ಕೆಮಾಡಿ
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-4 py-4">
            {[
              { name: 'ಬಜೆಟ್ ಟ್ರ್ಯಾಕರ್', icon: '💰' },
              { name: 'ದಾಸ್ತಾನು ನಿರ್ವಹಣೆ', icon: '📦' },
              { name: 'ಕೆಲಸದ ವೇಳಾಪಟ್ಟಿ', icon: '⏰' },
              { name: 'ವಿದ್ಯಾರ್ಥಿ ಗ್ರೇಡ್‌ಗಳು', icon: '📚' },
              { name: 'ಮಾರಾಟ ವರದಿ', icon: '📊' },
              { name: 'ಪ್ರಾಜೆಕ್ಟ್ ಟ್ರ್ಯಾಕರ್', icon: '✓' },
            ].map((template, index) => (
              <button
                key={index}
                onClick={() => {
                  createNewSpreadsheet();
                  setShowTemplatesDialog(false);
                  toast.success(`${template.name} ಟೆಂಪ್ಲೇಟ್ ರಚಿಸಲಾಗಿದೆ!`);
                }}
                className="border-2 border-gray-300 rounded-lg p-6 hover:border-blue-500 hover:shadow-lg transition-all text-center"
              >
                <div className="text-4xl mb-2">{template.icon}</div>
                <p className="text-sm font-medium">{template.name}</p>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Premium Dialog */}
      <Dialog open={showPremiumDialog} onOpenChange={setShowPremiumDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="w-6 h-6 text-yellow-500" />
              ಪ್ರೀಮಿಯಂಗೆ ಅಪ್‌ಗ್ರೇಡ್ ಮಾಡಿ
            </DialogTitle>
            <DialogDescription>
              ಹೆಚ್ಚುವರಿ ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ಅನ್‌ಲಾಕ್ ಮಾಡಿ
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-green-700 text-xs">✓</span>
                </div>
                <div>
                  <h4 className="font-medium text-sm">ಅನಿಯಮಿತ ಸ್ಪ್ರೆಡ್‌ಶೀಟ್‌ಗಳು</h4>
                  <p className="text-xs text-gray-500">ನಿಮಗೆ ಬೇಕಾದಷ್ಟು ಕಡತಗಳನ್ನು ರಚಿಸಿ</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-green-700 text-xs">✓</span>
                </div>
                <div>
                  <h4 className="font-medium text-sm">ಸುಧಾರಿತ ಸೂತ್ರಗಳು</h4>
                  <p className="text-xs text-gray-500">100+ ಅಂತರ್ನಿರ್ಮಿತ ಕಾರ್ಯಗಳು</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-green-700 text-xs">✓</span>
                </div>
                <div>
                  <h4 className="font-medium text-sm">ಕ್ಲೌಡ್ ಸಿಂಕ್</h4>
                  <p className="text-xs text-gray-500">ಎಲ್ಲಾ ಸಾಧನಗಳಲ್ಲಿ ಸ್ವಯಂಚಾ���ಿತ ಬ್ಯಾಕಪ್</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-green-700 text-xs">✓</span>
                </div>
                <div>
                  <h4 className="font-medium text-sm">ಪ್ರೀಮಿಯಂ ಟೆಂಪ್ಲೇಟ್‌ಗಳು</h4>
                  <p className="text-xs text-gray-500">ವೃತ್ತಿಪರವಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾದ ಟೆಂಪ್ಲೇಟ್‌ಗಳು</p>
                </div>
              </div>
            </div>
            <div className="border-t pt-4">
              <Button className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
                <Star className="w-4 h-4 mr-2" />
                ಪ್ರೀಮಿಯಂ ಪಡೆಯಿರಿ - ₹299/ತಿಂಗಳು
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
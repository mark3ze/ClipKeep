
// Fix: Declare chrome global for TypeScript environment
declare const chrome: any;

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Clipboard, 
  Trash2, 
  ExternalLink, 
  Image as ImageIcon, 
  Type as TextIcon,
  Copy,
  CheckCircle2,
  Settings,
  Clock
} from 'lucide-react';
import { ClipboardItem } from './types';
import { storage, copyToClipboard } from './utils/chromeApi';

const App: React.FC = () => {
  const [history, setHistory] = useState<ClipboardItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    const data = await storage.getHistory();
    setHistory(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadHistory();
    // In extension mode, listen for storage changes
    if (typeof chrome !== 'undefined' && chrome.storage) {
      const listener = (changes: any) => {
        if (changes.clipboardHistory) {
          setHistory(changes.clipboardHistory.newValue || []);
        }
      };
      chrome.storage.onChanged.addListener(listener);
      return () => chrome.storage.onChanged.removeListener(listener);
    }
  }, [loadHistory]);

  const handleCopy = async (item: ClipboardItem) => {
    const success = await copyToClipboard(item.content);
    if (success) {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleClear = async () => {
    if (window.confirm('Clear all clipboard history?')) {
      await storage.clearHistory();
      setHistory([]);
    }
  };

  const formatTime = (ts: number) => {
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-full w-full max-w-[400px] mx-auto bg-gray-50 text-gray-800 antialiased shadow-xl">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-600 rounded-lg">
            <Clipboard className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-gray-900">ClipKeep <span className="text-indigo-600">5</span></h1>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleClear}
            disabled={history.length === 0}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            title="Clear History"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Content Area */}
      <main className="flex-1 overflow-y-auto p-4 custom-scrollbar min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 py-20">
            <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-sm text-gray-500 font-medium">Syncing clipboard...</p>
          </div>
        ) : history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-20 text-center opacity-60">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
               <Copy className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 font-medium">History is empty</p>
            <p className="text-xs text-gray-400 mt-1">Copy something to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <div 
                key={item.id}
                onClick={() => handleCopy(item)}
                className={`group relative bg-white border rounded-xl p-3 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer active:scale-[0.98] ${copiedId === item.id ? 'border-green-400 bg-green-50' : 'border-gray-200'}`}
              >
                <div className="flex items-start gap-3">
                  {/* Icon Column */}
                  <div className="flex-shrink-0 mt-1">
                    {item.type === 'image' ? (
                      <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    ) : item.type === 'link' ? (
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                        <ExternalLink className="w-4 h-4" />
                      </div>
                    ) : (
                      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                        <TextIcon className="w-4 h-4" />
                      </div>
                    )}
                  </div>

                  {/* Text/Content Column */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        {item.type}
                      </span>
                      <div className="flex items-center gap-1 text-[10px] text-gray-400">
                        <Clock className="w-3 h-3" />
                        {formatTime(item.timestamp)}
                      </div>
                    </div>
                    
                    {item.type === 'image' ? (
                      <div className="relative mt-1">
                        <img 
                          src={item.content} 
                          alt="clipboard" 
                          className="max-h-32 rounded-lg border border-gray-100 object-cover w-full shadow-inner"
                        />
                      </div>
                    ) : (
                      <p className="text-sm text-gray-700 font-medium line-clamp-3 break-words leading-relaxed">
                        {item.content}
                      </p>
                    )}
                  </div>

                  {/* Action Overlay */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {copiedId === item.id ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4 text-indigo-400" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer Info */}
      <footer className="px-4 py-3 bg-white border-t border-gray-100 text-center">
         <p className="text-[10px] text-gray-400">
           Last 5 items saved automatically • v1.0.0
         </p>
      </footer>
    </div>
  );
};

export default App;

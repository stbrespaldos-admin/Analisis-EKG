import React from 'react';
import { ECGAnalysisResult } from '../types';
import { Clock, ChevronRight, Trash2, Activity } from 'lucide-react';

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: ECGAnalysisResult[];
  onSelect: (item: ECGAnalysisResult) => void;
  onClear: () => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ isOpen, onClose, history, onSelect, onClear }) => {
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <div className={`fixed inset-y-0 right-0 w-80 bg-white dark:bg-slate-900 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out border-l border-gray-200 dark:border-slate-700 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-4 border-b border-gray-200 dark:border-slate-800 flex justify-between items-center bg-medical-50 dark:bg-slate-800">
            <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-medical-600" />
              Historial Clínico
            </h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400">
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {history.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <Activity className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No hay análisis recientes.</p>
              </div>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { onSelect(item); onClose(); }}
                  className="w-full text-left p-3 rounded-xl border border-gray-200 dark:border-slate-700 hover:border-medical-400 dark:hover:border-medical-500 hover:bg-medical-50 dark:hover:bg-slate-800 transition-all group"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${item.findings.some(f => f.severity === 'critical') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {item.measurements.heartRate} lpm
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2">
                    {item.interpretation.split('.')[0]}
                  </h4>
                </button>
              ))
            )}
          </div>

          <div className="p-4 border-t border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900">
            <button 
              onClick={onClear}
              className="w-full flex items-center justify-center gap-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg text-sm transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Borrar Historial
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default HistorySidebar;
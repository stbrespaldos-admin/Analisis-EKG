import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import ECGUploader from './components/ECGUploader';
import AnalysisDashboard from './components/AnalysisDashboard';
import HistorySidebar from './components/HistorySidebar';
import { analyzeECGImage } from './services/geminiService';
import { ECGAnalysisResult, AppState } from './types';
import { Loader2 } from 'lucide-react';

const HISTORY_KEY = 'cardiolens_history_v1';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.UPLOAD);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ECGAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // History State
  const [history, setHistory] = useState<ECGAnalysisResult[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Load history on mount
  useEffect(() => {
    const saved = localStorage.getItem(HISTORY_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const saveToHistory = (result: ECGAnalysisResult) => {
    const newHistory = [result, ...history].slice(0, 20); // Keep last 20
    setHistory(newHistory);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  const handleHistorySelect = (item: ECGAnalysisResult) => {
    // Note: We don't save images in history to save space, so we use a placeholder or previous src if available
    // In a real backend app, we would fetch the image URL by ID.
    // For this demo, we assume the user just wants to see the data, or we keep the current image if compatible.
    setAnalysisResult(item);
    // If we select from history, we might not have the original image anymore if it was a different session.
    // We'll use a placeholder for the visualizer if imageSrc is null.
    if (!imageSrc) {
       setImageSrc("https://placehold.co/600x400/png?text=ECG+Archivado");
    }
    setAppState(AppState.RESULTS);
  };

  const handleImageSelected = async (base64: string, file: File) => {
    const objectUrl = URL.createObjectURL(file);
    setImageSrc(objectUrl);
    
    setAppState(AppState.ANALYZING);
    setErrorMsg(null);

    try {
      const result = await analyzeECGImage(base64);
      setAnalysisResult(result);
      saveToHistory(result); // Auto-save on success
      setAppState(AppState.RESULTS);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Error al analizar la imagen.");
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setAppState(AppState.UPLOAD);
    setImageSrc(null);
    setAnalysisResult(null);
    setErrorMsg(null);
  };

  return (
    <Layout onOpenHistory={() => setIsHistoryOpen(true)}>
      
      <HistorySidebar 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelect={handleHistorySelect}
        onClear={clearHistory}
      />

      {appState === AppState.UPLOAD && (
        <div className="mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Interpretación de ECG con IA
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Sube una imagen de un ECG para obtener análisis detallado de ritmo, isquemia, bloqueos y más.
            </p>
          </div>
          <ECGUploader onImageSelected={handleImageSelected} />
        </div>
      )}

      {appState === AppState.ANALYZING && (
        <div className="flex flex-col items-center justify-center h-[60vh] animate-in fade-in duration-500">
          <div className="relative">
            <div className="w-24 h-24 border-4 border-medical-100 dark:border-slate-700 rounded-full"></div>
            <div className="w-24 h-24 border-4 border-medical-500 rounded-full border-t-transparent animate-spin absolute top-0 left-0"></div>
            <Loader2 className="w-8 h-8 text-medical-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <h2 className="mt-8 text-xl font-semibold text-gray-900 dark:text-white">Analizando Trazado Completo...</h2>
          <p className="text-gray-500 dark:text-slate-400 mt-2">Buscando signos de isquemia, midiendo intervalos y verificando ritmo.</p>
        </div>
      )}

      {appState === AppState.ERROR && (
        <div className="flex flex-col items-center justify-center h-[50vh] text-center">
            <div className="bg-red-100 dark:bg-red-900/30 p-4 rounded-full mb-4">
                <span className="text-3xl">⚠️</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Análisis Fallido</h2>
            <p className="text-gray-600 dark:text-slate-300 mb-6 max-w-md">{errorMsg}</p>
            <button 
                onClick={handleReset}
                className="px-6 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-medium hover:opacity-90 transition-opacity"
            >
                Intentar de Nuevo
            </button>
        </div>
      )}

      {appState === AppState.RESULTS && analysisResult && imageSrc && (
        <div className="animate-in fade-in duration-500">
          <AnalysisDashboard 
            data={analysisResult} 
            imageSrc={imageSrc} 
            onReset={handleReset}
          />
        </div>
      )}
    </Layout>
  );
};

export default App;
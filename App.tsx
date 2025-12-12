import React, { useState } from 'react';
import Layout from './components/Layout';
import ECGUploader from './components/ECGUploader';
import AnalysisDashboard from './components/AnalysisDashboard';
import { analyzeECGImage } from './services/geminiService';
import { ECGAnalysisResult, AppState } from './types';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.UPLOAD);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ECGAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageSelected = async (base64: string, file: File) => {
    // Create a local URL for the preview to avoid re-rendering heavy base64 strings excessively
    const objectUrl = URL.createObjectURL(file);
    setImageSrc(objectUrl);
    
    setAppState(AppState.ANALYZING);
    setErrorMsg(null);

    try {
      // Call Gemini Service
      const result = await analyzeECGImage(base64);
      setAnalysisResult(result);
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
    <Layout>
      {appState === AppState.UPLOAD && (
        <div className="mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Interpretación de ECG con IA
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Sube una imagen de un ECG para obtener al instante intervalos estándar, cálculo del eje y un análisis estructurado del ritmo como herramienta de apoyo para la toma de decisiones clínicas.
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
          <h2 className="mt-8 text-xl font-semibold text-gray-900 dark:text-white">Analizando Trazado...</h2>
          <p className="text-gray-500 dark:text-slate-400 mt-2">Detectando cuadrículas, segmentando derivaciones y midiendo intervalos.</p>
          
          <div className="mt-8 w-64 h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
             <div className="h-full bg-medical-500 animate-[pulse_2s_ease-in-out_infinite] w-full origin-left scale-x-50"></div>
          </div>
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
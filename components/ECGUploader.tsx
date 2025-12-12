import React, { useCallback, useState, useEffect } from 'react';
import { Upload, Camera, Clipboard, FileImage, X } from 'lucide-react';

interface ECGUploaderProps {
  onImageSelected: (base64: string, file: File) => void;
}

const ECGUploader: React.FC<ECGUploaderProps> = ({ onImageSelected }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [pasteError, setPasteError] = useState<string | null>(null);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert("Por favor sube un archivo de imagen válido (JPG, PNG).");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      const cleanBase64 = base64.split(',')[1]; // Remove data URL prefix
      onImageSelected(cleanBase64, file);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handlePaste = useCallback((e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const blob = items[i].getAsFile();
        if (blob) processFile(blob);
        setPasteError(null);
        return;
      }
    }
    setPasteError("No se encontró ninguna imagen en el portapapeles.");
    setTimeout(() => setPasteError(null), 3000);
  }, []);

  useEffect(() => {
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handlePaste]);

  return (
    <div className="max-w-2xl mx-auto">
      <div 
        className={`relative border-2 border-dashed rounded-3xl p-12 transition-all duration-300 flex flex-col items-center justify-center text-center
          ${isDragging 
            ? 'border-medical-500 bg-medical-50 dark:bg-medical-900/20' 
            : 'border-gray-300 dark:border-slate-700 hover:border-medical-400 bg-white dark:bg-slate-800'
          }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <div className="w-20 h-20 bg-medical-100 dark:bg-medical-900/50 rounded-full flex items-center justify-center mb-6 text-medical-600 dark:text-medical-400">
          <Upload className="w-10 h-10" />
        </div>
        
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Subir Imagen de ECG
        </h3>
        <p className="text-gray-500 dark:text-slate-400 mb-8 max-w-sm">
          Arrastra y suelta tu archivo aquí, o haz clic para buscar. Soportamos JPG, PNG.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-md">
          <label className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer transition-all">
            <FileImage className="w-6 h-6 text-medical-500 mb-2" />
            <span className="text-sm font-medium dark:text-gray-300">Explorar</span>
            <input 
              type="file" 
              className="hidden" 
              accept="image/*"
              onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
            />
          </label>

          <label className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer transition-all">
            <Camera className="w-6 h-6 text-medical-500 mb-2" />
            <span className="text-sm font-medium dark:text-gray-300">Cámara</span>
            <input 
              type="file" 
              className="hidden" 
              accept="image/*" 
              capture="environment"
              onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
            />
          </label>

          <button 
            onClick={() => {
              // Trigger a visual cue for paste
              navigator.clipboard.read().then(items => {
                 // Chrome clipboard API handling if needed
              }).catch(() => {
                alert("Usa Ctrl+V / Cmd+V para pegar una imagen directamente.");
              });
            }}
            className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer transition-all"
          >
            <Clipboard className="w-6 h-6 text-medical-500 mb-2" />
            <span className="text-sm font-medium dark:text-gray-300">Pegar</span>
          </button>
        </div>

        {pasteError && (
          <div className="absolute bottom-4 bg-red-100 text-red-600 px-4 py-2 rounded-lg text-sm flex items-center">
            <X className="w-4 h-4 mr-2" /> {pasteError}
          </div>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
        <div className="p-4 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-gray-100 dark:border-slate-700">
            <div className="font-semibold text-gray-900 dark:text-white">Corrección Auto</div>
            <div className="text-xs text-gray-500 dark:text-slate-400 mt-1">Detecta ángulo e iluminación</div>
        </div>
        <div className="p-4 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-gray-100 dark:border-slate-700">
            <div className="font-semibold text-gray-900 dark:text-white">Detección de Rejilla</div>
            <div className="text-xs text-gray-500 dark:text-slate-400 mt-1">Calibra escala de 25mm/s</div>
        </div>
        <div className="p-4 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-gray-100 dark:border-slate-700">
            <div className="font-semibold text-gray-900 dark:text-white">Seguro</div>
            <div className="text-xs text-gray-500 dark:text-slate-400 mt-1">Procesamiento local previo</div>
        </div>
      </div>
    </div>
  );
};

export default ECGUploader;
import React, { useState } from 'react';
import { ECGAnalysisResult, ECGFinding } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea } from 'recharts';
import { FileText, Heart, Activity, AlertTriangle, CheckCircle, Download, Printer, ZoomIn, ZoomOut, ArrowLeft } from 'lucide-react';

interface AnalysisDashboardProps {
  data: ECGAnalysisResult;
  imageSrc: string;
  onReset: () => void;
}

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ data, imageSrc, onReset }) => {
  const [zoomLevel, setZoomLevel] = useState(1);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'warning': return 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800';
      default: return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800';
    }
  };

  const getCategoryName = (category: string) => {
    const map: Record<string, string> = {
      'Rhythm': 'Ritmo',
      'Conduction': 'Conducción',
      'Repolarization': 'Repolarización',
      'Other': 'Otros'
    };
    return map[category] || category;
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full print:block">
      
      {/* Estilos específicos para impresión (Informe PDF) */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Printable Report Section (Hidden on Screen) */}
      <div id="print-area" className="hidden print:block p-8 bg-white text-black">
        <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Informe Electrocardiográfico</h1>
            <p className="text-gray-600">Generado por CardioLens AI</p>
          </div>
          <div className="text-right">
            <p className="font-mono">ID: {data.id.slice(0, 8).toUpperCase()}</p>
            <p>{new Date(data.timestamp).toLocaleDateString()} {new Date(data.timestamp).toLocaleTimeString()}</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 text-sm border p-4 rounded bg-gray-50">
           <div>
             <span className="font-bold block">Paciente:</span> __________________________
           </div>
           <div>
             <span className="font-bold block">Solicitante:</span> __________________________
           </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
           <div className="border p-3 text-center">
             <div className="text-xs text-gray-500">FRECUENCIA</div>
             <div className="font-bold text-xl">{data.measurements.heartRate} lpm</div>
           </div>
           <div className="border p-3 text-center">
             <div className="text-xs text-gray-500">EJE QRS</div>
             <div className="font-bold text-xl">{data.measurements.axis}°</div>
           </div>
           <div className="border p-3 text-center">
             <div className="text-xs text-gray-500">QTC (BAZETT)</div>
             <div className="font-bold text-xl">{data.measurements.qtcInterval} ms</div>
           </div>
           <div className="border p-3 text-center">
             <div className="text-xs text-gray-500">PR</div>
             <div className="font-bold text-xl">{data.measurements.prInterval} ms</div>
           </div>
           <div className="border p-3 text-center">
             <div className="text-xs text-gray-500">QRS</div>
             <div className="font-bold text-xl">{data.measurements.qrsDuration} ms</div>
           </div>
           <div className="border p-3 text-center">
             <div className="text-xs text-gray-500">QT</div>
             <div className="font-bold text-xl">{data.measurements.qtInterval} ms</div>
           </div>
        </div>

        <div className="mb-8">
           <h3 className="font-bold text-lg border-b mb-3">Hallazgos e Interpretación</h3>
           <p className="text-justify leading-relaxed mb-4">{data.interpretation}</p>
           <ul className="list-disc pl-5 space-y-1">
              {data.findings.map((f, i) => (
                <li key={i} className="text-sm">
                  <span className="font-semibold">{getCategoryName(f.category)}:</span> {f.description}
                </li>
              ))}
           </ul>
        </div>

        <div className="mt-12 flex justify-between items-end">
            <div className="w-1/2">
                <p className="text-xs text-gray-400">
                    Advertencia: Este informe ha sido generado por IA como herramienta de apoyo. 
                    Debe ser verificado por un médico colegiado antes de tomar decisiones clínicas.
                </p>
            </div>
            <div className="w-64 border-t border-black pt-2 text-center">
                <p className="mb-8">Firma y Sello del Médico</p>
            </div>
        </div>
      </div>

      {/* Screen View (Left Column) */}
      <div className="lg:w-1/2 flex flex-col gap-4 no-print">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden flex flex-col h-[600px]">
          <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center bg-gray-50 dark:bg-slate-800/50">
            <h3 className="font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Trazado Original
            </h3>
            <div className="flex gap-2">
              <button onClick={() => setZoomLevel(Math.max(1, zoomLevel - 0.5))} className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-600 rounded">
                <ZoomOut className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              </button>
              <span className="text-xs flex items-center font-mono text-gray-500">{Math.round(zoomLevel * 100)}%</span>
              <button onClick={() => setZoomLevel(Math.min(4, zoomLevel + 0.5))} className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-600 rounded">
                <ZoomIn className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto relative bg-slate-900 flex items-center justify-center p-4 cursor-move">
            <div 
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center' }} 
              className="transition-transform duration-200 ease-out"
            >
              <div className="relative inline-block">
                <img src={imageSrc} alt="ECG" className="max-w-full h-auto rounded shadow-lg opacity-90" />
                <div className="absolute inset-0 pointer-events-none border-2 border-medical-500/30 rounded mix-blend-overlay"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-4">
           <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2">
                <Activity className="w-4 h-4 text-medical-500" /> 
                Reconstrucción Digital de Derivación (V5)
              </h3>
              <span className="text-xs text-gray-400">25mm/s 10mm/mV</span>
           </div>
           <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.simulatedDigitalSignal}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <YAxis hide domain={[-1.5, 2]} />
                <Line 
                  type="monotone" 
                  dataKey="voltage" 
                  stroke="#ef4444" 
                  strokeWidth={2} 
                  dot={false} 
                  isAnimationActive={true}
                />
              </LineChart>
            </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/* Screen View (Right Column) */}
      <div className="lg:w-1/2 flex flex-col gap-6 no-print">
        <div className="flex justify-between items-start">
            <div>
               <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Informe de Análisis</h2>
               <p className="text-sm text-gray-500 dark:text-gray-400">ID: {data.id.slice(0,8)} • {new Date(data.timestamp).toLocaleString()}</p>
            </div>
            <div className="flex gap-2">
                <button onClick={onReset} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">
                    <ArrowLeft className="w-4 h-4" /> Nuevo
                </button>
                <button onClick={handlePrint} className="flex items-center gap-2 px-3 py-2 text-sm bg-medical-600 text-white hover:bg-medical-700 rounded-lg shadow-sm">
                    <Printer className="w-4 h-4" /> Imprimir / PDF
                </button>
            </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
            <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Frecuencia</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white flex items-end gap-1">
              {data.measurements.heartRate} <span className="text-sm font-normal text-gray-400 mb-1">lpm</span>
            </div>
            <div className={`text-xs mt-2 px-2 py-0.5 rounded-full inline-block ${data.measurements.heartRate > 100 || data.measurements.heartRate < 60 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
              {data.measurements.heartRate > 100 ? 'Taqui' : data.measurements.heartRate < 60 ? 'Bradi' : 'Normal'}
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
            <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Intervalo PR</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white flex items-end gap-1">
              {data.measurements.prInterval} <span className="text-sm font-normal text-gray-400 mb-1">ms</span>
            </div>
             <div className="w-full bg-gray-200 h-1.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-medical-500 h-full rounded-full" style={{ width: `${Math.min((data.measurements.prInterval / 220) * 100, 100)}%` }}></div>
             </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
            <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Duración QRS</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white flex items-end gap-1">
              {data.measurements.qrsDuration} <span className="text-sm font-normal text-gray-400 mb-1">ms</span>
            </div>
            <div className={`text-xs mt-2 ${data.measurements.qrsDuration > 120 ? 'text-amber-600' : 'text-green-600'}`}>
                {data.measurements.qrsDuration > 120 ? 'Ensanchado' : 'Normal'}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
            <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">QTc (Bazett)</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white flex items-end gap-1">
              {data.measurements.qtcInterval} <span className="text-sm font-normal text-gray-400 mb-1">ms</span>
            </div>
             <div className={`text-xs mt-2 ${data.measurements.qtcInterval > 450 ? 'text-red-600' : 'text-green-600'}`}>
                {data.measurements.qtcInterval > 450 ? 'Prolongado' : 'Normal'}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden flex-1">
           <div className="border-b border-gray-200 dark:border-slate-700 px-6 py-4 bg-gray-50 dark:bg-slate-800/50">
             <h3 className="font-semibold text-gray-900 dark:text-white">Hallazgos Clínicos</h3>
           </div>
           
           <div className="p-6 space-y-6">
              <div className="space-y-3">
                 {data.findings.length === 0 ? (
                    <div className="text-gray-500 italic">No se detectaron anomalías significativas.</div>
                 ) : (
                    data.findings.map((finding, idx) => (
                        <div key={idx} className={`flex items-start gap-3 p-3 rounded-lg border ${getSeverityColor(finding.severity)}`}>
                            {finding.severity === 'critical' ? <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" /> : <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />}
                            <div>
                                <span className="font-semibold uppercase text-xs tracking-wider opacity-80 block mb-1">{getCategoryName(finding.category)}</span>
                                <span className="text-sm font-medium">{finding.description}</span>
                            </div>
                        </div>
                    ))
                 )}
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-slate-700">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Interpretación Detallada</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                    {data.interpretation}
                </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisDashboard;
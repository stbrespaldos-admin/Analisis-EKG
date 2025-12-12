import React from 'react';
import { Activity, ShieldCheck, Moon, Sun, History } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  onOpenHistory?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, onOpenHistory }) => {
  const [isDark, setIsDark] = React.useState(false);

  React.useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-200">
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-gray-200 dark:border-slate-700 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-medical-600 dark:text-medical-400">
            <Activity className="h-8 w-8" strokeWidth={2.5} />
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">CardioLens AI</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center text-xs text-gray-500 dark:text-slate-400 bg-gray-100 dark:bg-slate-700 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3 h-3 mr-1" />
              HIPAA / ISO 27001
            </div>
            
            {onOpenHistory && (
              <button
                onClick={onOpenHistory}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-300 transition-colors flex items-center gap-1"
                title="Historial de Pacientes"
              >
                <History className="w-5 h-5" />
                <span className="text-sm font-medium hidden sm:inline">Historial</span>
              </button>
            )}

            <button 
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-300 transition-colors"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:p-0">
        {children}
      </main>

      <footer className="border-t border-gray-200 dark:border-slate-800 mt-12 py-8 bg-white dark:bg-slate-900 print:hidden">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-400 dark:text-slate-500">
            AVISO LEGAL: Herramienta de apoyo educativo. NO sustituye el criterio médico profesional.
            Los datos se procesan localmente y via API segura, pero verifique siempre con la clínica.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SourcesList } from './components/SourcesList';
import { MarkdownView } from './components/MarkdownView';
import { fetchDailySummary } from './services/newsService';
import { NewsData, FetchState } from './types';
import { RefreshCw, AlertCircle, Newspaper, Loader2, Zap } from 'lucide-react';

const App: React.FC = () => {
  const [data, setData] = useState<NewsData | null>(null);
  const [status, setStatus] = useState<FetchState>(FetchState.IDLE);
  const [error, setError] = useState<string | null>(null);

  const loadNews = async () => {
    setStatus(FetchState.LOADING);
    setError(null);
    try {
      const result = await fetchDailySummary();
      setData(result);
      setStatus(FetchState.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error al conectar con el servicio de noticias.");
      setStatus(FetchState.ERROR);
    }
  };

  // Initial load
  useEffect(() => {
    loadNews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Header />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Intro Section */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-white">Monitor Económico</h2>
            <p className="text-slate-400 mt-1 flex items-center flex-wrap gap-y-1">
              Resumen semanal, noticias del día, <span className="font-semibold text-slate-200 mx-1">portales oficiales</span>,
              <span className="font-semibold text-slate-200 mx-1">análisis de sentimiento</span> e
              <span className="inline-flex items-center mx-1 px-2 py-0.5 rounded bg-yellow-900/50 text-yellow-200 text-xs font-bold border border-yellow-700">indicadores clave</span>.
            </p>
          </div>
          
          <button
            onClick={loadNews}
            disabled={status === FetchState.LOADING}
            className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm
              ${status === FetchState.LOADING 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700' 
                : 'bg-blue-600 text-white hover:bg-blue-500 active:transform active:scale-95'
              }`}
          >
            {status === FetchState.LOADING ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            {status === FetchState.LOADING ? 'Analizando mercado...' : 'Actualizar Reporte'}
          </button>
        </div>

        {/* Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content Column (Left - 2/3) */}
          <div className="lg:col-span-2 space-y-6">
            
            {status === FetchState.ERROR && (
              <div className="bg-red-900/20 border-l-4 border-red-500 p-4 rounded-r-lg">
                <div className="flex">
                  <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
                  <div>
                    <h3 className="text-sm font-medium text-red-300">Error al cargar noticias</h3>
                    <p className="text-sm text-red-200 mt-1">{error}</p>
                    <button onClick={loadNews} className="text-red-300 underline text-sm mt-2 hover:text-red-100">Intentar de nuevo</button>
                  </div>
                </div>
              </div>
            )}

            {status === FetchState.LOADING && (
              <div className="bg-slate-800 rounded-xl shadow-sm border border-slate-700 p-12 flex flex-col items-center justify-center text-center min-h-[400px]">
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-20"></div>
                  <div className="relative bg-slate-800 p-4 rounded-full border-2 border-blue-500/30 shadow-sm">
                    <Newspaper className="h-8 w-8 text-blue-400 animate-pulse" />
                  </div>
                </div>
                <h3 className="mt-6 text-lg font-medium text-white">Generando reporte completo...</h3>
                <p className="mt-2 text-slate-400 max-w-sm">
                  Consultando fuentes, detectando sentimiento de mercado y comparando indicadores clave.
                </p>
              </div>
            )}

            {status === FetchState.SUCCESS && data && (
              <div className="bg-slate-800 rounded-xl shadow-sm border border-slate-700 overflow-hidden">
                <div className="p-8">
                  <div className="flex items-center space-x-2 mb-6">
                     <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-900/50 text-blue-200 text-xs font-medium border border-blue-800">
                       <Zap className="w-3 h-3 mr-1 fill-current" />
                       Reporte IA
                     </span>
                     <span className="text-slate-400 text-xs border-l border-slate-600 pl-2">
                       Actualizado: {new Date(data.timestamp).toLocaleTimeString()}
                     </span>
                  </div>
                  <article className="prose-slate">
                    <MarkdownView content={data.summary} />
                  </article>
                </div>
              </div>
            )}
            
            {status === FetchState.IDLE && (
               <div className="bg-slate-800 rounded-xl shadow-sm border border-slate-700 p-12 text-center text-slate-500 min-h-[400px] flex items-center justify-center">
                 <p>Presiona "Actualizar Reporte" para comenzar el análisis.</p>
               </div>
            )}
          </div>

          {/* Sidebar Column (Right - 1/3) */}
          <div className="lg:col-span-1 space-y-6">
             {status === FetchState.SUCCESS && data ? (
               <SourcesList sources={data.sources} />
             ) : (
               /* Skeleton for Sidebar */
               status === FetchState.LOADING && (
                 <div className="bg-slate-800 rounded-xl shadow-sm border border-slate-700 p-6 animate-pulse">
                   <div className="h-5 bg-slate-700 rounded w-1/2 mb-4"></div>
                   <div className="space-y-4">
                     {[1, 2, 3, 4].map((i) => (
                       <div key={i} className="flex items-center space-x-3">
                         <div className="h-10 w-10 bg-slate-700 rounded"></div>
                         <div className="flex-1">
                           <div className="h-3 bg-slate-700 rounded w-3/4 mb-2"></div>
                           <div className="h-2 bg-slate-700 rounded w-1/2"></div>
                         </div>
                       </div>
                     ))}
                   </div>
                 </div>
               )
             )}
             
             {/* Info Card */}
             <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-lg border border-slate-700 p-6 text-white">
               <h4 className="font-bold text-lg mb-2 text-yellow-400">Sobre EcoVen</h4>
               <p className="text-slate-300 text-sm leading-relaxed">
                 Inteligencia artificial aplicada al monitoreo de la economía venezolana. Noticias clasificadas por fuente, análisis de sentimiento, mercado inmobiliario y datos en tiempo real.
               </p>
             </div>
          </div>

        </div>
      </main>

      <footer className="bg-slate-900 border-t border-slate-800 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} EcoVen. Desarrollado con Gemini API.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
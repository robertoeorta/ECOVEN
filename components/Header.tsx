import React from 'react';
import { Calendar } from 'lucide-react';

export const Header: React.FC = () => {
  const today = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="sticky top-0 z-50 bg-slate-900 text-white shadow-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-auto py-4 sm:h-28">
          <div className="flex flex-col justify-center items-start">
             {/* Logo Section */}
             {/* Ensure 'logo.png' is placed in the public directory */}
             <div className="mb-2">
                <img 
                  src="/logo.png" 
                  alt="EcoVen - Monitor Inteligente Económico" 
                  className="h-14 sm:h-20 w-auto object-contain"
                  onError={(e) => {
                    // Fallback in case image is missing
                    e.currentTarget.style.display = 'none';
                    const fallback = document.getElementById('logo-fallback');
                    if (fallback) fallback.classList.remove('hidden');
                  }}
                />
                {/* Fallback Text if image fails */}
                <h1 id="logo-fallback" className="hidden text-3xl font-bold tracking-wide text-white leading-none">
                  ECO<span className="text-yellow-500">VEN</span>
                </h1>
             </div>
             
            <p className="text-[11px] sm:text-sm text-slate-300 uppercase tracking-wide font-medium pl-1">
                Monitor Económico Inteligente de Roberto Orta Martinez <a href="https://instagram.com/robertoortamartinez" target="_blank" rel="noopener noreferrer" className="text-yellow-500 font-bold hover:text-yellow-400 transition-colors">@robertoortamartinez</a>
            </p>
          </div>

          {/* Date Section */}
          <div className="hidden md:flex items-center text-sm text-slate-300 bg-slate-800 px-4 py-2 rounded-full border border-slate-700 shadow-sm">
            <Calendar className="h-4 w-4 mr-2 text-yellow-500" />
            <span className="capitalize font-medium">{today}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
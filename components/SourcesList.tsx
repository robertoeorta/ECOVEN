import React from 'react';
import { Source } from '../types';
import { ExternalLink, Globe } from 'lucide-react';

interface SourcesListProps {
  sources: Source[];
}

export const SourcesList: React.FC<SourcesListProps> = ({ sources }) => {
  if (sources.length === 0) return null;

  return (
    <div className="bg-slate-800 rounded-xl shadow-sm border border-slate-700 overflow-hidden">
      <div className="bg-slate-900/50 px-6 py-4 border-b border-slate-700">
        <h3 className="text-lg font-semibold text-slate-200 flex items-center">
          <Globe className="h-5 w-5 mr-2 text-blue-500" />
          Fuentes Consultadas
        </h3>
        <p className="text-sm text-slate-400 mt-1">Enlaces directos extraídos por Google Search</p>
      </div>
      <div className="p-6">
        <ul className="space-y-3">
          {sources.map((source, index) => (
            <li key={index} className="group">
              <a 
                href={source.uri} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start p-3 rounded-lg hover:bg-slate-700 transition-colors duration-200"
              >
                <ExternalLink className="h-4 w-4 text-blue-400 mt-1 mr-3 flex-shrink-0 group-hover:text-blue-300" />
                <div>
                  <h4 className="text-sm font-medium text-slate-300 group-hover:text-blue-300 leading-snug">
                    {source.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 truncate max-w-[200px] sm:max-w-xs group-hover:text-slate-400">
                    {source.uri}
                  </p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
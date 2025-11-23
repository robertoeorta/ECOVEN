import React from 'react';
import { Image as ImageIcon } from 'lucide-react';

// A lightweight component to render the structured text from Gemini.
// Enhanced to handle inline links [text](url), bold highlights **text**, headers, TABLES, and IMAGES.

interface MarkdownViewProps {
  content: string;
}

export const MarkdownView: React.FC<MarkdownViewProps> = ({ content }) => {
  
  // Helper to render bold text with a highlight effect
  const renderBold = (text: string, keyPrefix: string) => {
    // Split capturing the bold text
    const parts = text.split(/\*\*(.*?)\*\*/g); 
    return parts.map((part, i) => {
       // Odd indices are the captured bold text
       if (i % 2 === 1) {
         return (
            <strong 
                key={`${keyPrefix}-${i}`} 
                className="font-bold text-yellow-200 bg-yellow-900/40 px-1 rounded-sm border-b-2 border-yellow-700/50"
            >
                {part}
            </strong>
         );
       }
       return <span key={`${keyPrefix}-${i}`}>{part}</span>;
    });
  };

  // Helper to parse links first, then bold text inside/outside links
  const renderLinksAndBold = (text: string, uniqueKey: string) => {
    // Regex for [text](url)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const elements: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = linkRegex.exec(text)) !== null) {
      // 1. Text before the link
      const preText = text.substring(lastIndex, match.index);
      if (preText) {
        elements.push(...renderBold(preText, `${uniqueKey}-pre-${lastIndex}`));
      }

      // 2. The Link itself
      const linkText = match[1];
      const linkUrl = match[2];
      
      elements.push(
        <a 
          key={`${uniqueKey}-link-${match.index}`}
          href={linkUrl} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-blue-400 hover:text-blue-300 hover:underline font-medium inline-flex items-center gap-1 mx-1"
        >
          {/* We allow bolding inside link text too */}
          {renderBold(linkText, `${uniqueKey}-link-inner-${match.index}`)}
        </a>
      );

      lastIndex = linkRegex.lastIndex;
    }

    // 3. Remaining text after the last link
    const postText = text.substring(lastIndex);
    if (postText) {
      elements.push(...renderBold(postText, `${uniqueKey}-post`));
    }

    return elements;
  };

  // Helper to render a table block
  const renderTable = (rows: string[], tableIdx: number) => {
    // Basic Markdown Table Parsing
    // 1. Clean rows: remove leading/trailing pipes
    const cleanRows = rows.map(row => {
        let r = row.trim();
        if (r.startsWith('|')) r = r.substring(1);
        if (r.endsWith('|')) r = r.substring(0, r.length - 1);
        return r.split('|').map(c => c.trim());
    });

    if (cleanRows.length < 2) return null; // Needs at least header and separator

    const headerRow = cleanRows[0];
    const separatorRow = cleanRows[1];
    const bodyRows = cleanRows.slice(2);

    // Verify separator (must contain dashes)
    if (!separatorRow.some(cell => cell.includes('-'))) return null;

    return (
      <div key={`table-${tableIdx}`} className="overflow-x-auto my-6 rounded-lg border border-slate-700 shadow-sm">
        <table className="min-w-full divide-y divide-slate-700">
          <thead className="bg-slate-900/50">
            <tr>
              {headerRow.map((h, i) => (
                <th key={i} className="px-6 py-3 text-left text-xs font-bold text-slate-300 uppercase tracking-wider">
                  {renderLinksAndBold(h, `th-${tableIdx}-${i}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-slate-800 divide-y divide-slate-700">
            {bodyRows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-slate-700/50 transition-colors">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {renderLinksAndBold(cell, `td-${tableIdx}-${rIdx}-${cIdx}`)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const parseContent = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i].trim();

      // 1. Table Detection (lines starting with |)
      if (line.startsWith('|')) {
        const tableRows: string[] = [];
        // Capture all consecutive lines starting with |
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          tableRows.push(lines[i].trim());
          i++;
        }
        elements.push(renderTable(tableRows, i));
        continue;
      }

      // 2. Image Detection: ![alt](url)
      // Check for markdown image format specifically
      const imgMatch = line.match(/^!\[(.*?)\]\((.*?)\)$/);
      if (imgMatch) {
          const altText = imgMatch[1];
          const url = imgMatch[2];
          elements.push(
            <div key={`img-${i}`} className="my-6 flex justify-center w-full">
                <div className="relative group max-w-full sm:max-w-md rounded-lg overflow-hidden shadow-lg border border-slate-700">
                    <img 
                        src={url} 
                        alt={altText} 
                        className="w-full h-auto object-cover max-h-64"
                        onError={(e) => {
                            // Fallback if image fails to load
                            (e.target as HTMLImageElement).style.display = 'none';
                            (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                        }}
                    />
                    <div className="hidden absolute inset-0 bg-slate-800 flex items-center justify-center text-slate-500">
                        <ImageIcon className="h-8 w-8" />
                        <span className="ml-2 text-xs">Imagen no disponible</span>
                    </div>
                </div>
            </div>
          );
          i++;
          continue;
      }

      // 3. Empty Lines
      if (!line) {
        elements.push(<div key={`spacer-${i}`} className="h-4"></div>);
        i++;
        continue;
      }

      // 4. Horizontal Rules
      if (line === '---' || line === '***' || line === '___') {
        elements.push(<hr key={`hr-${i}`} className="my-8 border-slate-700 border-t-2" />);
        i++;
        continue;
      }

      // 5. Headers
      if (line.startsWith('## ')) {
        elements.push(
            <h2 key={`h2-${i}`} className="text-3xl font-bold text-white mt-12 mb-6 pb-4 border-b-2 border-slate-600">
                {line.replace(/^##\s+/, '')}
            </h2>
        );
        i++;
        continue;
      }
      
      // News Headlines (###)
      if (line.startsWith('### ')) {
        // We add a top border and padding to create a separation line between news items
        elements.push(
            <h3 key={`h3-${i}`} className="text-xl font-bold text-slate-100 mt-8 pt-6 border-t border-slate-700 mb-3 leading-tight flex items-start">
               {/* Remove the ### and render any formatting inside */}
                {renderLinksAndBold(line.replace(/^###\s+/, ''), `h3-${i}`)}
            </h3>
        );
        i++;
        continue;
      }
      
      // 6. Bullet points
      if (line.startsWith('* ') || line.startsWith('- ')) {
         const content = line.substring(2);
         elements.push(
          <div key={`li-${i}`} className="flex items-start mb-3 ml-4">
            <span className="mr-3 text-slate-500 mt-2 h-1.5 w-1.5 bg-yellow-500 rounded-full flex-shrink-0"></span>
            <div className="text-slate-300 leading-relaxed">
                {renderLinksAndBold(content, `li-${i}`)}
            </div>
          </div>
        );
        i++;
        continue;
      }

      // 7. Standard paragraph
      elements.push(
        <p key={`p-${i}`} className="text-slate-300 leading-relaxed mb-3 text-base">
          {renderLinksAndBold(line, `p-${i}`)}
        </p>
      );
      i++;
    }

    return elements;
  };

  return (
    <div className="prose prose-invert max-w-none">
      {parseContent(content)}
    </div>
  );
};
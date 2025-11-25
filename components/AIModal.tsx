import React from 'react';
import { X, Sparkles } from 'lucide-react';

interface AIModalProps {
  title: string;
  content: string;
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
}

const AIModal: React.FC<AIModalProps> = ({ title, content, isOpen, onClose, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl animate-in fade-in zoom-in duration-200 border border-slate-800">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-950 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="bg-purple-600 p-2 rounded-full shadow-sm shadow-purple-500/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white">{title}</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="w-12 h-12 border-4 border-slate-700 border-t-cyan-500 rounded-full animate-spin"></div>
              <p className="text-cyan-400 font-medium animate-pulse">Gemini está analisando...</p>
            </div>
          ) : (
            <div className="prose max-w-none text-slate-300 whitespace-pre-line leading-relaxed font-mono text-sm">
               {content}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 rounded-b-2xl flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 hover:bg-slate-800 font-medium transition-colors"
          >
            Fechar
          </button>
          <button 
            onClick={() => {
                navigator.clipboard.writeText(content);
                alert('Copiado para área de transferência!');
            }}
            className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500 font-medium flex items-center gap-2 transition-colors shadow-lg shadow-cyan-500/20"
            disabled={isLoading}
          >
            Copiar Texto
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIModal;
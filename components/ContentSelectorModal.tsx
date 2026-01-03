import React, { useState } from 'react';
import { GraphNode } from '../types';
import { Icon } from './Icon';
import { curatePresentation } from '../services/geminiService';

interface ContentSelectorModalProps {
  sourceNode: GraphNode;
  onConfirm: (selectedTypes: string[], autoCurate: boolean) => void;
  onCancel: () => void;
}

export const ContentSelectorModal: React.FC<ContentSelectorModalProps> = ({ sourceNode, onConfirm, onCancel }) => {
  const [selected, setSelected] = useState<string[]>(['notes']);
  const [isProcessing, setIsProcessing] = useState(false);

  const options = [
    { id: 'notes', label: 'Notes / Markdown', icon: 'FileText' },
    { id: 'code', label: 'Code Blocks & Output', icon: 'FileCode' },
    { id: 'audio', label: 'Audio / Voice Logs', icon: 'Mic' },
    { id: 'images', label: 'Generated Images', icon: 'Image' },
  ];

  const toggleOption = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleSmartSelect = async () => {
    setIsProcessing(true);
    // Simulate Gemini "thinking" time for UI effect
    await new Promise(r => setTimeout(r, 1500));
    onConfirm([], true); // Send true for autoCurate
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-nexus-800 border border-nexus-600 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-nexus-800 to-nexus-700 px-6 py-4 border-b border-nexus-600 flex items-center gap-3">
          <div className="p-2 bg-orange-500/20 rounded-lg text-orange-400">
             <Icon name="MonitorPlay" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Connect to Presentation</h2>
            <p className="text-sm text-gray-400">Importing from <span className="text-blue-400 font-mono">{sourceNode.data.label}</span></p>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
           <div className="space-y-3">
             <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Select Content to Sync</h3>
             <div className="grid grid-cols-2 gap-3">
               {options.map(opt => (
                 <button
                   key={opt.id}
                   onClick={() => toggleOption(opt.id)}
                   className={`
                     flex items-center gap-3 p-3 rounded-xl border text-left transition-all
                     ${selected.includes(opt.id) 
                       ? 'bg-blue-500/20 border-blue-500/50 text-white' 
                       : 'bg-nexus-900 border-nexus-700 text-gray-400 hover:border-nexus-500'}
                   `}
                 >
                   <Icon name={opt.icon} size={18} />
                   <span className="text-sm font-medium">{opt.label}</span>
                   {selected.includes(opt.id) && <Icon name="CheckCircle" size={16} className="ml-auto text-blue-400" />}
                 </button>
               ))}
             </div>
           </div>

           {/* Gemini Action */}
           <div className="bg-purple-900/20 border border-purple-500/30 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-purple-500/20 rounded-full text-purple-400 animate-pulse">
                   <Icon name="Sparkles" size={20} />
                 </div>
                 <div>
                   <h4 className="text-sm font-bold text-white">Auto-Curate with Gemini</h4>
                   <p className="text-xs text-purple-200/70">Analyze and pick the best slides automatically.</p>
                 </div>
              </div>
              <button 
                onClick={handleSmartSelect}
                disabled={isProcessing}
                className="bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                {isProcessing ? 'Thinking...' : 'Curate'}
              </button>
           </div>
        </div>

        {/* Footer */}
        <div className="bg-nexus-900/50 px-6 py-4 border-t border-nexus-700 flex justify-between items-center">
           <button onClick={onCancel} className="text-gray-400 hover:text-white text-sm font-medium">Cancel</button>
           <button 
             onClick={() => onConfirm(selected, false)}
             className="bg-nexus-accent hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg shadow-blue-500/20"
           >
             Connect & Import
           </button>
        </div>

      </div>
    </div>
  );
};
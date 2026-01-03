import React, { useState, useMemo } from 'react';
import { GraphNode, PresentationSlide } from '../types';
import { Icon } from './Icon';

interface PresentationViewProps {
  node: GraphNode;
  onClose: () => void;
  onSmartCompile?: (nodeId: string) => void;
}

export const PresentationView: React.FC<PresentationViewProps> = ({ node, onClose, onSmartCompile }) => {
  const slides = node.data.presentationSlides || [];
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);
  const [isCompiling, setIsCompiling] = useState(false);

  const currentSlide = slides[currentSlideIdx];

  const nextSlide = () => {
    if (currentSlideIdx < slides.length - 1) setCurrentSlideIdx(prev => prev + 1);
  };

  const prevSlide = () => {
    if (currentSlideIdx > 0) setCurrentSlideIdx(prev => prev - 1);
  };

  const handleCompile = async () => {
    if (onSmartCompile) {
      setIsCompiling(true);
      await onSmartCompile(node.id);
      setIsCompiling(false);
      setCurrentSlideIdx(0);
    }
  };

  // Group slides by section
  const slidesBySection = useMemo(() => {
    const groups: Record<string, { slide: PresentationSlide; index: number }[]> = {};
    slides.forEach((slide, index) => {
      const section = slide.section || 'General';
      if (!groups[section]) groups[section] = [];
      groups[section].push({ slide, index });
    });
    return groups;
  }, [slides]);

  return (
    <div className="absolute inset-0 z-30 bg-nexus-900 flex flex-col animate-in fade-in duration-300">
      {/* Toolbar */}
      <div className="h-14 border-b border-nexus-700 bg-nexus-800 flex items-center justify-between px-6 shrink-0">
         <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-2 hover:bg-nexus-700 rounded-full text-gray-400 transition-colors">
              <Icon name="X" size={20} />
            </button>
            <span className="font-bold text-white text-lg flex items-center gap-2">
              <Icon name="MonitorPlay" size={20} className="text-orange-400" />
              {node.data.label}
            </span>
         </div>
         <div className="flex items-center gap-4 text-sm text-gray-400">
            {onSmartCompile && (
              <button 
                onClick={handleCompile}
                disabled={isCompiling}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white px-4 py-1.5 rounded-full font-bold shadow-lg transition-all disabled:opacity-50"
              >
                 <Icon name="Sparkles" size={16} className={isCompiling ? "animate-spin" : ""} />
                 {isCompiling ? 'Auto-Compiling...' : 'Smart Compile'}
              </button>
            )}
            <div className="h-4 w-px bg-nexus-700" />
            <button className="flex items-center gap-2 hover:text-white transition-colors">
               <Icon name="Play" size={16} /> Present
            </button>
         </div>
      </div>

      {/* Main Stage */}
      <div className="flex-1 flex overflow-hidden">
         {/* Sidebar Thumbnails (Grouped) */}
         <div className="w-64 border-r border-nexus-700 bg-nexus-800/50 p-4 space-y-6 overflow-y-auto">
            {(Object.entries(slidesBySection) as [string, { slide: PresentationSlide; index: number }[]][]).map(([section, items]) => (
              <div key={section}>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 pl-2 border-l-2 border-nexus-700">
                  {section}
                </h4>
                <div className="space-y-2">
                  {items.map(({ slide, index }) => (
                    <div 
                      key={slide.id}
                      onClick={() => setCurrentSlideIdx(index)}
                      className={`
                        p-3 rounded-lg border cursor-pointer transition-all relative overflow-hidden group
                        ${currentSlideIdx === index ? 'bg-orange-500/20 border-orange-500' : 'bg-nexus-900 border-nexus-700 hover:border-gray-500'}
                      `}
                    >
                      <div className="text-xs font-bold text-gray-300 mb-1 truncate relative z-10">{slide.title}</div>
                      <div className="text-[10px] text-gray-500 truncate relative z-10">{slide.content.slice(0, 30)}...</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            {slides.length === 0 && (
               <div className="text-center text-gray-500 text-xs py-8">
                 <Icon name="Layout" size={32} className="mx-auto mb-2 opacity-50" />
                 Connect data sources or click "Smart Compile" to generate content.
               </div>
            )}
         </div>

         {/* Slide View */}
         <div className="flex-1 bg-black relative flex items-center justify-center p-12">
            {currentSlide ? (
              <div className="w-full max-w-5xl aspect-video bg-white text-black rounded-lg shadow-2xl p-16 flex flex-col relative overflow-hidden">
                  {/* Decorative Section Header */}
                  {currentSlide.section && (
                    <div className="absolute top-0 right-0 bg-orange-500 text-white text-xs font-bold px-4 py-2 rounded-bl-xl shadow-md uppercase tracking-widest">
                      {currentSlide.section}
                    </div>
                  )}

                  <div className="text-5xl font-bold mb-8 border-b-4 border-orange-500 pb-6 text-gray-900">
                    {currentSlide.title}
                  </div>
                  <div className="flex-1 text-xl leading-relaxed whitespace-pre-wrap font-sans text-gray-700">
                    {currentSlide.type === 'list' ? (
                       <ul className="list-disc pl-8 space-y-3 marker:text-orange-500">
                         {currentSlide.content.split('\n').map((line, i) => (
                           <li key={i}>{line.replace(/^-\s*/, '')}</li>
                         ))}
                       </ul>
                    ) : (
                       currentSlide.content
                    )}
                  </div>
                  <div className="mt-auto pt-6 text-sm text-gray-400 flex justify-between border-t border-gray-100 items-center">
                     <span className="flex items-center gap-2">
                       <span className="w-2 h-2 rounded-full bg-green-500" />
                       Source: {slideSourceLabel(node, currentSlide.sourceNodeId)}
                     </span>
                     <span className="font-mono text-gray-300">{currentSlideIdx + 1} / {slides.length}</span>
                  </div>
              </div>
            ) : (
              <div className="text-center">
                 <Icon name="MonitorPlay" size={64} className="text-nexus-700 mx-auto mb-4" />
                 <h3 className="text-2xl font-bold text-gray-600">Empty Deck</h3>
                 <p className="text-gray-500 mt-2">Wire up connections and hit Smart Compile.</p>
              </div>
            )}
            
            {/* Nav Controls */}
            {slides.length > 0 && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6 bg-nexus-800/90 backdrop-blur rounded-full px-8 py-3 border border-nexus-600 shadow-2xl">
                 <button onClick={prevSlide} className="text-white hover:text-orange-400 transition-colors p-1"><Icon name="ArrowRight" className="rotate-180" size={24} /></button>
                 <span className="text-sm font-mono text-gray-300 font-bold tracking-widest">{currentSlideIdx + 1} / {slides.length}</span>
                 <button onClick={nextSlide} className="text-white hover:text-orange-400 transition-colors p-1"><Icon name="ArrowRight" size={24} /></button>
              </div>
            )}
         </div>
      </div>
    </div>
  );
};

// Helper
const slideSourceLabel = (currentNode: GraphNode, sourceId: string) => {
   return "Linked Notebook"; 
};

import React from 'react';
import { GraphNode } from '../types';
import { Icon } from './Icon';

interface NodePreviewTooltipProps {
  node: GraphNode;
}

export const NodePreviewTooltip: React.FC<NodePreviewTooltipProps> = ({ node }) => {
  // Extract content capability flags
  const slides = node.data.presentationSlides || [];
  const cells = node.data.notebookContent || [];
  
  const hasAudio = slides.some(s => s.type === 'audio');
  const hasVideo = slides.some(s => s.type === 'video') || cells.some(c => c.type === 'video');
  const hasImages = slides.some(s => s.type === 'image');
  const hasDocs = cells.length > 0;
  
  const isRichMedia = hasAudio || hasVideo || hasImages;

  return (
    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-72 bg-black/90 backdrop-blur-xl border border-white/10 rounded-xl p-4 shadow-2xl z-[100] text-left animate-in fade-in zoom-in-95 duration-200 pointer-events-none">
      {/* Arrow Indicator */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-black/90 border-t border-l border-white/10 rotate-45" />
      
      <div className="relative z-10 space-y-4">
        {/* Header with Type */}
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-2">
                <Icon name="Eye" size={14} className="text-nexus-accent" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">NoteStudio Preview</span>
            </div>
            <span className="text-[10px] text-gray-500 font-mono">
                {isRichMedia ? 'RICH MEDIA' : 'DOCS'}
            </span>
        </div>

        {/* Content Preview Grid */}
        <div className="space-y-3">
            
            {/* 1. Visual/Image Section */}
            {hasImages && (
                <div className="relative group rounded-lg overflow-hidden border border-white/10 bg-gray-900 h-32 flex items-center justify-center">
                     {/* Placeholder Pattern */}
                     <div 
                        className="absolute inset-0 opacity-20" 
                        style={{ backgroundImage: 'radial-gradient(circle, #4b5563 1px, transparent 1px)', backgroundSize: '8px 8px' }} 
                     />
                     <div className="text-center">
                         <Icon name="Image" size={24} className="text-blue-400 mx-auto mb-1" />
                         <span className="text-[10px] text-gray-400">3 Visual Assets</span>
                     </div>
                     {/* Overlay Label */}
                     <div className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-black/60 rounded text-[9px] text-white backdrop-blur">
                        VISUAL
                     </div>
                </div>
            )}

            {/* 2. Video Section */}
            {hasVideo && (
                <div className="relative group rounded-lg overflow-hidden border border-white/10 bg-gray-900 h-32 flex items-center justify-center">
                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                     <div className="absolute inset-0 flex items-center justify-center z-20">
                         <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-sm shadow-xl">
                            <Icon name="Play" size={16} className="text-white fill-white" />
                         </div>
                     </div>
                     <span className="absolute bottom-2 right-2 text-[9px] text-white font-mono z-20">02:14</span>
                     <div className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-red-600/80 rounded text-[9px] text-white backdrop-blur z-20">
                        VIDEO
                     </div>
                </div>
            )}

            {/* 3. Audio Section */}
            {hasAudio && (
                <div className="bg-nexus-800/50 rounded-lg p-3 flex items-center gap-3 border border-white/5">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 animate-pulse">
                        <Icon name="Mic" size={14} />
                    </div>
                    <div className="flex-1 space-y-1">
                        <div className="text-[10px] text-gray-400 font-bold uppercase">Voice Log #04</div>
                        <div className="h-1 bg-gray-700 rounded-full overflow-hidden flex items-center">
                            {/* Fake waveform bars */}
                            <div className="h-full w-1/2 bg-purple-500" />
                        </div>
                    </div>
                    <span className="text-[9px] text-gray-500">AUDIO</span>
                </div>
            )}

            {/* 4. Documents/Text Section */}
            {hasDocs && (
                 <div className="space-y-1">
                     <div className="text-[10px] text-gray-500 font-bold uppercase mb-1">Document Snippet</div>
                     <div className="text-xs text-gray-400 font-mono bg-black/40 p-3 rounded border border-white/5 line-clamp-4 leading-relaxed">
                        <span className="text-blue-400"># Analysis</span>
                        <br/>
                        {cells[0].content || "// No content available..."}
                     </div>
                 </div>
            )}
            
            {/* Fallback for Config Nodes */}
            {!isRichMedia && !hasDocs && (
                <div className="text-xs text-gray-500 text-center py-4 bg-white/5 rounded-lg border border-dashed border-white/10">
                    <Icon name="Activity" size={16} className="mx-auto mb-2 opacity-50" />
                    System Node Configured
                </div>
            )}
        </div>

        {/* Quick Actions Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-white/5">
             <div className="flex -space-x-1">
                {[1,2,3].map(i => (
                    <div key={i} className="w-4 h-4 rounded-full bg-gray-700 border border-black flex items-center justify-center text-[6px] text-white">
                        {String.fromCharCode(64+i)}
                    </div>
                ))}
             </div>
             <div className="text-[9px] text-nexus-accent flex items-center gap-1">
                 Double-click to open <Icon name="ArrowRight" size={8} />
             </div>
        </div>
      </div>
    </div>
  );
};

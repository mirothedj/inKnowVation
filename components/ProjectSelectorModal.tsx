
import React, { useState } from 'react';
import { Project } from '../types';
import { Icon } from './Icon';

interface ProjectSelectorModalProps {
  currentProjectId: string;
  projects: Project[];
  onSelect: (projectId: string) => void;
  onCancel: () => void;
}

export const ProjectSelectorModal: React.FC<ProjectSelectorModalProps> = ({ 
  currentProjectId, 
  projects, 
  onSelect, 
  onCancel 
}) => {
  const [search, setSearch] = useState('');
  
  // Filter out current project to prevent immediate self-loop
  const availableProjects = projects.filter(p => 
    p.id !== currentProjectId && 
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-nexus-900 border border-pink-500/30 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <div className="bg-gradient-to-r from-pink-900/50 to-nexus-900 px-6 py-4 border-b border-pink-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-pink-500/20 rounded-lg text-pink-400">
                <Icon name="Share2" size={20} />
             </div>
             <div>
               <h2 className="text-lg font-bold text-white">Link Workflow</h2>
               <p className="text-xs text-pink-200/60">Connect an external project dependency.</p>
             </div>
          </div>
          <button onClick={onCancel} className="text-gray-500 hover:text-white">
            <Icon name="X" size={20} />
          </button>
        </div>

        <div className="p-4 space-y-4">
           {/* Search */}
           <div className="relative">
              <Icon name="Search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input 
                 autoFocus
                 className="w-full bg-nexus-950 border border-nexus-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-pink-500 focus:outline-none placeholder:text-gray-600"
                 placeholder="Search projects..."
                 value={search}
                 onChange={(e) => setSearch(e.target.value)}
              />
           </div>

           {/* List */}
           <div className="h-64 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {availableProjects.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 text-xs">
                   <Icon name="FolderOpen" size={24} className="mb-2 opacity-30" />
                   {projects.length <= 1 ? "No other projects created yet." : "No matching projects found."}
                </div>
              ) : (
                availableProjects.map(p => (
                   <button
                     key={p.id}
                     onClick={() => onSelect(p.id)}
                     className="w-full text-left p-3 rounded-xl border border-nexus-800 bg-nexus-800/50 hover:bg-nexus-800 hover:border-pink-500/50 transition-all group"
                   >
                      <div className="flex items-center justify-between mb-1">
                         <span className="font-bold text-gray-200 group-hover:text-pink-400 transition-colors">{p.name}</span>
                         <Icon name="ArrowRight" size={14} className="text-nexus-700 group-hover:text-pink-500 -translate-x-2 group-hover:translate-x-0 transition-transform" />
                      </div>
                      <p className="text-[10px] text-gray-500 line-clamp-1">{p.description || "No description"}</p>
                   </button>
                ))
              )}
           </div>
        </div>

        <div className="bg-nexus-950 px-6 py-3 border-t border-nexus-800 flex justify-end">
           <button onClick={onCancel} className="text-xs text-gray-400 hover:text-white px-4 py-2">Cancel</button>
        </div>

      </div>
    </div>
  );
};

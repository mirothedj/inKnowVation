
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/Store';
import { Icon } from './Icon';

interface GlobalSearchModalProps {
  onClose: () => void;
}

type SearchResult = 
  | { type: 'project', id: string, label: string, subLabel: string, projectId: string }
  | { type: 'node', id: string, label: string, subLabel: string, projectId: string, icon: string }
  | { type: 'content', id: string, label: string, subLabel: string, projectId: string, nodeId: string };

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ onClose }) => {
  const { projects } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    
    const lowerQuery = query.toLowerCase();
    const found: SearchResult[] = [];

    projects.forEach(p => {
        // 1. Search Project
        if (p.name.toLowerCase().includes(lowerQuery) || p.description?.toLowerCase().includes(lowerQuery)) {
            found.push({
                type: 'project',
                id: p.id,
                label: p.name,
                subLabel: 'Project Workspace',
                projectId: p.id
            });
        }

        // 2. Search Nodes
        p.nodes.forEach(n => {
            if (n.data.label.toLowerCase().includes(lowerQuery) || n.data.type.toLowerCase().includes(lowerQuery)) {
                found.push({
                    type: 'node',
                    id: n.id,
                    label: n.data.label,
                    subLabel: `Node in ${p.name}`,
                    projectId: p.id,
                    icon: n.data.type
                });
            }

            // 3. Search Content (Notebooks)
            if (n.data.notebookContent) {
                const matchingCell = n.data.notebookContent.find(c => c.content.toLowerCase().includes(lowerQuery));
                if (matchingCell) {
                     found.push({
                        type: 'content',
                        id: matchingCell.id,
                        label: `Content in ${n.data.label}`,
                        subLabel: matchingCell.content.slice(0, 60) + '...',
                        projectId: p.id,
                        nodeId: n.id
                    });
                }
            }
        });
    });

    return found.slice(0, 10); // Limit results
  }, [query, projects]);

  const handleSelect = (result: SearchResult) => {
    navigate(`/workspace/${result.projectId}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-32 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-nexus-900 border border-nexus-700 w-full max-w-xl rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-4 border-b border-nexus-700">
           <Icon name="Search" className="text-nexus-accent" size={20} />
           <input 
             ref={inputRef}
             className="flex-1 bg-transparent border-none outline-none text-white text-lg placeholder-gray-500 font-sans"
             placeholder="Search projects, nodes, or code..."
             value={query}
             onChange={e => setQuery(e.target.value)}
           />
           <button onClick={onClose} className="p-1 hover:bg-white/10 rounded">
             <span className="text-xs text-gray-500 font-bold px-2 py-1 border border-nexus-700 rounded font-mono">ESC</span>
           </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
            {results.length === 0 && query && (
                <div className="p-8 text-center text-gray-500">
                    <p>No results found for "{query}"</p>
                </div>
            )}
            
            {results.length === 0 && !query && (
                <div className="p-8 text-center text-gray-500 text-sm">
                    Type to search across your entire innovative universe.
                </div>
            )}

            {results.map((r, i) => (
                <button
                   key={`${r.type}-${r.id}-${i}`}
                   onClick={() => handleSelect(r)}
                   className="w-full text-left px-4 py-3 hover:bg-nexus-800 border-b border-nexus-700/50 last:border-0 flex items-center gap-4 group transition-colors"
                >
                   <div className={`p-2 rounded-lg ${r.type === 'project' ? 'bg-blue-500/20 text-blue-400' : r.type === 'node' ? 'bg-purple-500/20 text-purple-400' : 'bg-green-500/20 text-green-400'}`}>
                      <Icon name={r.type === 'project' ? 'FolderOpen' : r.type === 'node' ? 'Cpu' : 'FileText'} size={18} />
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-gray-200 group-hover:text-white truncate">
                          {r.label}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                          {r.subLabel}
                      </div>
                   </div>
                   <Icon name="ArrowRight" size={14} className="text-gray-600 group-hover:text-nexus-accent opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                </button>
            ))}
        </div>
        
        <div className="bg-nexus-950/50 px-4 py-2 border-t border-nexus-700 flex items-center justify-between text-[10px] text-gray-500">
            <span>Search powered by local graph index</span>
            <span className="flex items-center gap-2 font-mono">
                <span>Navigate</span> <div className="flex gap-0.5"><span className="bg-nexus-800 px-1 rounded">↑</span><span className="bg-nexus-800 px-1 rounded">↓</span></div>
                <span>Select</span> <span className="bg-nexus-800 px-1 rounded">↵</span>
            </span>
        </div>
      </div>
    </div>
  );
};

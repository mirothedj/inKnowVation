
import React, { useState, useEffect } from 'react';
import { useStore } from '../context/Store';
import { Icon } from './Icon';
import { Link, useLocation } from 'react-router-dom';
import { GlobalSearchModal } from './GlobalSearchModal';

export const Navbar: React.FC = () => {
  const { currentProjectId, getProject } = useStore();
  const project = currentProjectId ? getProject(currentProjectId) : null;
  const location = useLocation();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            setIsSearchOpen(true);
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <header className="h-16 border-b border-nexus-700 bg-nexus-900/50 backdrop-blur flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 text-nexus-accent hover:text-blue-400 transition-colors">
            <Icon name="Cpu" size={28} />
            <span className="font-bold text-xl tracking-tight hidden md:block">NEXUS<span className="text-white">HUB</span></span>
          </Link>
          
          <div className="h-6 w-px bg-nexus-700 mx-2 hidden md:block" />
          
          {project && location.pathname !== '/' && (
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <span className="opacity-50">Project /</span>
              <span className="font-medium text-white">{project.name}</span>
            </div>
          )}
        </div>

        {/* Search Bar - Center */}
        <div className="hidden md:flex flex-1 max-w-md mx-6 justify-center">
          <button 
            onClick={() => setIsSearchOpen(true)}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-full bg-nexus-900/50 border border-nexus-700 text-gray-500 hover:text-gray-300 hover:border-nexus-600 hover:bg-nexus-800 transition-all group"
          >
            <Icon name="Search" size={16} className="group-hover:text-white transition-colors" />
            <span className="text-sm">Search workspace...</span>
            <span className="ml-auto text-[10px] bg-white/5 border border-white/10 rounded px-1.5 py-0.5 font-mono">⌘K</span>
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsSearchOpen(true)}
            className="md:hidden p-2 hover:bg-nexus-800 rounded-lg text-gray-400 hover:text-white transition-colors"
          >
              <Icon name="Search" size={20} />
          </button>

          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-nexus-800 rounded-full border border-nexus-700 text-xs text-nexus-400" title="This project is licensed under MIT">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            MIT Open Source
          </div>
          <button className="p-2 hover:bg-nexus-800 rounded-lg text-gray-400 hover:text-white transition-colors">
              <Icon name="Settings" size={20} />
          </button>
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold">
            JD
          </div>
        </div>
      </header>

      {isSearchOpen && <GlobalSearchModal onClose={() => setIsSearchOpen(false)} />}
    </>
  );
};

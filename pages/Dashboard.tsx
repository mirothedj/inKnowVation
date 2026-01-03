import React, { useState } from 'react';
import { useStore } from '../context/Store';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { NODE_TEMPLATES } from '../constants';
import { ServiceType } from '../types';

export const Dashboard: React.FC = () => {
  const { projects, createProject, setCurrentProjectId, deleteProject } = useStore();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  const handleCreate = () => {
    if (!newProjectName.trim()) return;
    createProject(newProjectName, newProjectDesc);
    setIsModalOpen(false);
    // Navigation happens automatically in Store via currentProjectId change? 
    // Actually we need to find the ID. 
    // Simplified: Just redirect to the latest project or rely on user clicking. 
    // Ideally createProject returns ID, but context void. 
    // We will let the user click the new card or auto-navigate if we refactored context, but for now user clicks card.
  };

  const openProject = (id: string) => {
    setCurrentProjectId(id);
    navigate(`/workspace/${id}`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
           <h1 className="text-3xl font-bold text-white mb-2">My Projects</h1>
           <p className="text-nexus-400 text-gray-400">Manage your connected notebooks and visual workflows.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-nexus-accent hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-blue-500/20"
        >
          <Icon name="Plus" size={20} />
          Architect New Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(project => (
          <div key={project.id} className="group bg-nexus-800 border border-nexus-700 rounded-xl p-6 hover:border-nexus-accent transition-all duration-300 hover:shadow-xl hover:-translate-y-1 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
               <button onClick={(e) => { e.stopPropagation(); deleteProject(project.id); }} className="text-gray-500 hover:text-red-400">
                 <Icon name="Trash2" size={18} />
               </button>
             </div>
             
             <div 
               className="cursor-pointer"
               onClick={() => openProject(project.id)}
             >
                <div className="mb-4">
                  <div className="h-10 w-10 rounded-lg bg-nexus-900 border border-nexus-700 flex items-center justify-center text-gray-300 mb-4 group-hover:border-nexus-accent group-hover:text-nexus-accent transition-colors">
                    <Icon name="FolderOpen" size={20} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">{project.name}</h3>
                  <p className="text-sm text-gray-400 line-clamp-2 h-10">{project.description || 'No description provided.'}</p>
                </div>

                <div className="flex items-center gap-2 mb-4 h-8">
                   {/* Show icons for unique node types in project */}
                   {Array.from(new Set(project.nodes.map(n => n.data.type))).slice(0, 5).map(t => {
                     const type = t as ServiceType;
                     const tpl = NODE_TEMPLATES[type];
                     return (
                       <div key={type} title={tpl?.name} className="p-1.5 rounded bg-nexus-900/50 text-gray-400 border border-nexus-700/50">
                         <Icon name={tpl?.icon || 'Cpu'} size={14} />
                       </div>
                     );
                   })}
                   <span className="text-xs text-gray-600 ml-2">
                     {project.nodes.length} Nodes
                   </span>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500 border-t border-nexus-700 pt-4 mt-auto">
                   <span>Updated {new Date(project.lastModified).toLocaleDateString()}</span>
                   <span className="flex items-center gap-1 text-nexus-accent group-hover:translate-x-1 transition-transform">
                     Open Graph <Icon name="ArrowRight" size={12} />
                   </span>
                </div>
             </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-nexus-800 border border-nexus-700 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6">Architect Project</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Project Name</label>
                <input 
                  autoFocus
                  className="w-full bg-nexus-900 border border-nexus-700 rounded-lg px-4 py-2 text-white focus:border-nexus-accent focus:outline-none"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="e.g., Multi-Agent Analysis"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Description</label>
                <textarea 
                  className="w-full bg-nexus-900 border border-nexus-700 rounded-lg px-4 py-2 text-white focus:border-nexus-accent focus:outline-none h-24 resize-none"
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  placeholder="Describe the workflow you want to build..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreate}
                disabled={!newProjectName.trim()}
                className="bg-nexus-accent hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Start Building
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
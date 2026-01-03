
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../context/Store';
import { VisualBuilder } from '../components/VisualBuilder';
import { GraphNode, NotebookCell, PresentationSlide } from '../types';
import { Icon } from '../components/Icon';
import { generateCellContent, generateSmartPresentation } from '../services/geminiService';
import { ContentSelectorModal } from '../components/ContentSelectorModal';
import { PresentationView } from '../components/PresentationView';
import { ProjectSelectorModal } from '../components/ProjectSelectorModal';
import { v4 as uuidv4 } from 'uuid';

export const Workspace: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    projects,
    getProject, 
    addNodeToProject, 
    updateNodePosition, 
    removeNode, 
    connectNodes, 
    removeEdge,
    updateNotebookContent,
    updateNodeData 
  } = useStore();
  
  const project = id ? getProject(id) : undefined;
  
  // View State
  const [activeView, setActiveView] = useState<'graph' | 'notebook' | 'presentation'>('graph');
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);

  // Modal State for Smart Selection
  const [pendingConnection, setPendingConnection] = useState<{source: string, target: string} | null>(null);
  
  // Modal State for Project Linking
  const [linkingNodeId, setLinkingNodeId] = useState<string | null>(null);

  // Local state for the currently open notebook/presentation
  const [currentCells, setCurrentCells] = useState<NotebookCell[]>([]);

  useEffect(() => {
    if (!project) {
      navigate('/');
      return;
    }
  }, [project, navigate]);

  const handleOpenNode = (node: GraphNode) => {
    // 1. Project Link Handling
    if (node.data.type === 'PROJECT_LINK') {
      if (node.data.linkedProjectId) {
        // Navigate to the linked project
        navigate(`/workspace/${node.data.linkedProjectId}`);
      } else {
        // Open Selector
        setLinkingNodeId(node.id);
      }
      return;
    }

    // 2. Notebook Handling
    if (node.data.type === 'JUPYTER') {
      setActiveNodeId(node.id);
      setCurrentCells(node.data.notebookContent || []);
      setActiveView('notebook');
    } 
    // 3. Presentation Handling
    else if (node.data.type === 'PRESENTATION') {
      setActiveNodeId(node.id);
      setActiveView('presentation');
    } 
    else {
      console.log("Settings for node:", node.data.label);
    }
  };

  const handleBackToGraph = () => {
    setActiveView('graph');
    setActiveNodeId(null);
  };

  // Connection Interception
  const handleConnect = (sourceId: string, targetId: string) => {
    if (!project) return;
    const targetNode = project.nodes.find(n => n.id === targetId);
    
    // If target is Presentation, show modal!
    if (targetNode?.data.type === 'PRESENTATION') {
      setPendingConnection({ source: sourceId, target: targetId });
    } else {
      connectNodes(project.id, sourceId, targetId);
    }
  };

  const handleConfirmConnection = async (selectedTypes: string[], autoCurate: boolean) => {
    if (!pendingConnection || !project) return;
    const { source, target } = pendingConnection;
    
    // Connect visual wire
    connectNodes(project.id, source, target);
    setPendingConnection(null);

    // If auto-curate is selected, we trigger a smart compile for the single node immediately
    if (autoCurate) {
       await performSmartCompile(target, [source]);
    }
  };

  // Project Linking Confirmation
  const handleProjectLinkSelect = (targetProjectId: string) => {
    if (!project || !linkingNodeId) return;
    
    const targetProject = projects.find(p => p.id === targetProjectId);
    if (targetProject) {
      updateNodeData(project.id, linkingNodeId, {
        linkedProjectId: targetProjectId,
        label: `Link: ${targetProject.name}`,
        syncStatus: 'synced'
      });
    }
    setLinkingNodeId(null);
  };

  // The logic to gather data and call Gemini
  const performSmartCompile = async (targetNodeId: string, specificSourceIds?: string[]) => {
    if (!project) return;
    const targetNode = project.nodes.find(n => n.id === targetNodeId);
    if (!targetNode) return;

    // Identify sources
    // If specificSourceIds provided, use those. Otherwise find all connected sources.
    let sources: GraphNode[] = [];
    if (specificSourceIds) {
      sources = project.nodes.filter(n => specificSourceIds.includes(n.id));
    } else {
      const incomingEdges = project.edges.filter(e => e.target === targetNodeId);
      const sourceIds = incomingEdges.map(e => e.source);
      sources = project.nodes.filter(n => sourceIds.includes(n.id));
    }

    // Extract content from sources
    const contextData = sources.map(node => {
      let content = "";
      if (node.data.notebookContent) {
        content = node.data.notebookContent.map(c => c.content).join('\n');
      } else {
        content = `Connected Service: ${node.data.label} (${node.data.type})`;
      }
      return {
        id: node.id,
        label: node.data.label,
        content
      };
    });

    if (contextData.length === 0) return;

    // Call Service
    const generatedSlides = await generateSmartPresentation(contextData);

    // Map to Slide Model
    const newSlides: PresentationSlide[] = generatedSlides.map(item => ({
       id: uuidv4(),
       sourceNodeId: sources[0]?.id || 'unknown', // Simplified source tracking
       title: item.title,
       content: item.content,
       type: item.type as any,
       section: item.section || 'General'
    }));

    // Update Store (Visual Hack: Direct Mutation for Demo)
    // In a real app we would use updateNodeData action
    targetNode.data.presentationSlides = newSlides;
  };

  const handleSmartCompileRequest = async (nodeId: string) => {
     await performSmartCompile(nodeId);
  };

  // Notebook Logic (Scoped to active node)
  const handleCellChange = (cellId: string, newContent: string) => {
    const updated = currentCells.map(c => c.id === cellId ? { ...c, content: newContent } : c);
    setCurrentCells(updated);
    if (project && activeNodeId) updateNotebookContent(project.id, activeNodeId, updated);
  };

  const addCell = (type: 'code' | 'markdown' | 'ai-prompt') => {
    const newCell: NotebookCell = {
      id: uuidv4(),
      type,
      content: '',
      output: ''
    };
    const updated = [...currentCells, newCell];
    setCurrentCells(updated);
    if (project && activeNodeId) updateNotebookContent(project.id, activeNodeId, updated);
  };

  const executeCell = async (cell: NotebookCell) => {
    if (!project || !activeNodeId) return;

    // Determine connected AI services for this notebook node
    // Find edges where target is activeNodeId
    const incomingEdges = project.edges.filter(e => e.target === activeNodeId);
    const sourceNodes = incomingEdges.map(e => project.nodes.find(n => n.id === e.source)).filter(Boolean);
    
    // Check for capabilities
    const hasGemini = sourceNodes.some(n => n?.data.type === 'GEMINI');
    const hasKaggle = sourceNodes.some(n => n?.data.type === 'KAGGLE');

    // Optimistic UI
    const setExecuting = (isExec: boolean, out?: string) => {
      const updated = currentCells.map(c => c.id === cell.id ? { ...c, isExecuting: isExec, output: out ?? c.output } : c);
      setCurrentCells(updated);
      updateNotebookContent(project.id, activeNodeId, updated);
    };

    setExecuting(true);

    try {
      if (cell.type === 'ai-prompt') {
        if (hasGemini) {
          const result = await generateCellContent(cell.content);
          setExecuting(false, result);
        } else {
          setExecuting(false, "Error: No Gemini Node connected to this notebook. Please wire a Gemini node in the Graph view.");
        }
      } else if (cell.type === 'code') {
        await new Promise(r => setTimeout(r, 800));
        let output = `[Kernel] Executed.\n`;
        if (hasKaggle) output += `[Kaggle Connection] Dataset available: cosmos-1\n`;
        setExecuting(false, output + `> ${cell.content.slice(0, 30)}...`);
      }
    } catch (e) {
      setExecuting(false, "Execution Error");
    }
  };

  if (!project) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden">
      {/* Workspace Header */}
      <div className="h-12 bg-nexus-800 border-b border-nexus-700 flex items-center justify-between px-6 shrink-0 shadow-md z-20">
         <div className="flex items-center gap-4">
            {activeView !== 'graph' ? (
              <button 
                onClick={handleBackToGraph}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                <Icon name="ArrowRight" size={16} className="rotate-180" />
                Back to Graph
              </button>
            ) : (
              <span className="text-gray-400 text-sm font-medium">Graph Architect View</span>
            )}
            
            <div className="h-4 w-px bg-nexus-700" />
            
            {activeView !== 'graph' && activeNodeId && (
              <span className="text-white font-semibold flex items-center gap-2">
                <Icon name={activeView === 'presentation' ? 'MonitorPlay' : 'FileCode'} size={16} className={activeView === 'presentation' ? 'text-orange-400' : 'text-blue-400'} />
                {project.nodes.find(n => n.id === activeNodeId)?.data.label}
              </span>
            )}
         </div>

         <div className="flex items-center gap-3">
             <div className="bg-nexus-900 px-3 py-1 rounded text-xs text-gray-500 border border-nexus-700">
               {project.nodes.length} Active Nodes
             </div>
         </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative">
        
        {/* GRAPH VIEW */}
        <div className={`absolute inset-0 transition-opacity duration-300 ${activeView === 'graph' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
          <VisualBuilder 
            nodes={project.nodes}
            edges={project.edges}
            onAddNode={(type, pos) => addNodeToProject(project.id, type, pos)}
            onMoveNode={(nodeId, pos) => updateNodePosition(project.id, nodeId, pos)}
            onRemoveNode={(nodeId) => removeNode(project.id, nodeId)}
            onConnect={handleConnect} 
            onRemoveEdge={(edgeId) => removeEdge(project.id, edgeId)}
            onSelectNode={handleOpenNode}
          />
        </div>

        {/* NOTEBOOK EDITOR VIEW */}
        {activeView === 'notebook' && (
          <div className="absolute inset-0 bg-nexus-900 z-20 overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto space-y-6">
                {currentCells.map(cell => (
                  <div key={cell.id} className={`
                    group relative rounded-xl border overflow-hidden transition-all
                    ${cell.type === 'ai-prompt' ? 'border-purple-500/30 bg-purple-900/10' : 'border-nexus-700 bg-nexus-800/50'}
                  `}>
                      <div className="flex items-center justify-between px-4 py-2 border-b border-nexus-700/50 bg-black/20">
                           <span className="text-xs font-mono uppercase tracking-wider text-gray-500 flex items-center gap-2">
                             {cell.type === 'ai-prompt' && <Icon name="Sparkles" size={12} className="text-purple-400" />}
                             {cell.type === 'code' && <Icon name="FileCode" size={12} className="text-blue-400" />}
                             {cell.type === 'markdown' && <Icon name="BookOpen" size={12} className="text-green-400" />}
                             {cell.type}
                           </span>
                           {(cell.type === 'code' || cell.type === 'ai-prompt') && (
                             <button 
                               onClick={() => executeCell(cell)}
                               disabled={cell.isExecuting}
                               className={`flex items-center gap-1 text-xs font-bold px-3 py-1 rounded transition-colors ${cell.isExecuting ? 'text-gray-500' : 'text-blue-400 hover:bg-blue-500/10'}`}
                             >
                               <Icon name="Play" size={14} />
                               {cell.isExecuting ? 'Running...' : 'Run'}
                             </button>
                           )}
                      </div>
                      <textarea 
                         value={cell.content}
                         onChange={(e) => handleCellChange(cell.id, e.target.value)}
                         className="w-full bg-transparent text-gray-200 font-mono text-sm p-3 focus:outline-none resize-y min-h-[100px]"
                       />
                       {cell.output && (
                          <div className="border-t border-nexus-700/50 bg-black/40 p-3 font-mono text-sm text-gray-300 whitespace-pre-wrap">
                            {cell.output}
                          </div>
                        )}
                  </div>
                ))}

                <div className="flex justify-center gap-4 py-8 border-t border-dashed border-nexus-800 mt-8">
                  <button onClick={() => addCell('code')} className="flex items-center gap-2 px-4 py-2 rounded-full bg-nexus-800 border border-nexus-700 hover:border-blue-500 hover:text-blue-400 transition-all text-sm text-gray-400">
                    <Icon name="Plus" size={16} /> Code
                  </button>
                  <button onClick={() => addCell('markdown')} className="flex items-center gap-2 px-4 py-2 rounded-full bg-nexus-800 border border-nexus-700 hover:border-green-500 hover:text-green-400 transition-all text-sm text-gray-400">
                    <Icon name="Plus" size={16} /> Markdown
                  </button>
                  <button onClick={() => addCell('ai-prompt')} className="flex items-center gap-2 px-4 py-2 rounded-full bg-purple-900/20 border border-purple-500/30 hover:bg-purple-900/40 hover:text-purple-300 transition-all text-sm text-purple-400">
                    <Icon name="Sparkles" size={16} /> AI Assistant
                  </button>
               </div>
            </div>
          </div>
        )}

        {/* PRESENTATION VIEW */}
        {activeView === 'presentation' && activeNodeId && (
          <PresentationView 
            node={project.nodes.find(n => n.id === activeNodeId)!}
            onClose={handleBackToGraph}
            onSmartCompile={handleSmartCompileRequest}
          />
        )}

        {/* CONNECTION MODAL */}
        {pendingConnection && (
          <ContentSelectorModal 
            sourceNode={project.nodes.find(n => n.id === pendingConnection.source)!}
            onConfirm={handleConfirmConnection}
            onCancel={() => setPendingConnection(null)}
          />
        )}

        {/* PROJECT LINKING MODAL */}
        {linkingNodeId && (
           <ProjectSelectorModal 
             currentProjectId={project.id}
             projects={projects}
             onSelect={handleProjectLinkSelect}
             onCancel={() => setLinkingNodeId(null)}
           />
        )}
      </div>
    </div>
  );
};

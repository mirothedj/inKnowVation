
import React, { useState, useRef, useEffect } from 'react';
import { GraphNode, GraphEdge, ServiceType } from '../types';
import { NODE_TEMPLATES } from '../constants';
import { Icon } from './Icon';
import { NodePreviewTooltip } from './NodePreviewTooltip';

interface VisualBuilderProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onAddNode: (type: ServiceType, pos: { x: number, y: number }) => void;
  onMoveNode: (nodeId: string, pos: { x: number, y: number }) => void;
  onRemoveNode: (nodeId: string) => void;
  onConnect: (sourceId: string, targetId: string) => void;
  onRemoveEdge: (edgeId: string) => void;
  onSelectNode: (node: GraphNode) => void;
}

export const VisualBuilder: React.FC<VisualBuilderProps> = ({
  nodes,
  edges,
  onAddNode,
  onMoveNode,
  onRemoveNode,
  onConnect,
  onRemoveEdge,
  onSelectNode
}) => {
  // State
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [wiringStart, setWiringStart] = useState<string | null>(null); // Node ID
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [panning, setPanning] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [showWires, setShowWires] = useState(true);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  
  const canvasRef = useRef<HTMLDivElement>(null);

  // Constants
  const NODE_WIDTH = 260;
  
  // Neon Color Palette
  const NEON_COLORS = {
    AI: '#d946ef',    // Fuchsia 500
    DATA: '#06b6d4',  // Cyan 500
    COMPUTE: '#3b82f6', // Blue 500
    NOTEBOOK: '#84cc16', // Lime 500
    PRES: '#f97316',   // Orange 500
    PROJECT: '#ec4899', // Pink 500
    DEFAULT: '#64748b' // Slate 500
  };

  const getNodeColor = (type: ServiceType) => {
      const tpl = NODE_TEMPLATES[type];
      if (!tpl) return NEON_COLORS.DEFAULT;
      if (type === 'GEMINI' || type === 'OPENAI' || type === 'NOTEBOOKLM') return NEON_COLORS.AI;
      if (type === 'DATABRICKS') return NEON_COLORS.COMPUTE;
      if (type === 'JUPYTER') return NEON_COLORS.NOTEBOOK;
      if (type === 'PRESENTATION') return NEON_COLORS.PRES;
      if (type === 'PROJECT_LINK') return NEON_COLORS.PROJECT;
      return NEON_COLORS.DATA; // Fallback for Kaggle/Wolfram
  };

  // --- Handlers ---

  const handleMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    setDraggingNode(nodeId);
    setDragOffset({
      x: (e.clientX - panOffset.x) / scale - node.position.x,
      y: (e.clientY - panOffset.y) / scale - node.position.y
    });
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    setPanning(true);
    setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setMousePos({
        x: (e.clientX - rect.left - panOffset.x) / scale,
        y: (e.clientY - rect.top - panOffset.y) / scale
      });
    }

    if (draggingNode) {
      onMoveNode(draggingNode, {
        x: (e.clientX - panOffset.x) / scale - dragOffset.x,
        y: (e.clientY - panOffset.y) / scale - dragOffset.y
      });
    }

    if (panning) {
      setPanOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setDraggingNode(null);
    setWiringStart(null);
    setPanning(false);
  };

  const startWiring = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setWiringStart(nodeId);
  };

  const finishWiring = (e: React.MouseEvent, targetId: string) => {
    e.stopPropagation();
    if (wiringStart && wiringStart !== targetId) {
      onConnect(wiringStart, targetId);
    }
    setWiringStart(null);
  };

  const getOutputPortPos = (node: GraphNode) => ({ 
      x: node.position.x + NODE_WIDTH + 6,
      y: node.position.y + 50 
  });

  const getInputPortPos = (node: GraphNode) => ({ 
      x: node.position.x - 6,
      y: node.position.y + 50 
  });

  const renderNeonWire = (start: {x: number, y: number}, end: {x: number, y: number}, color: string, active = false) => {
    const dist = Math.abs(end.x - start.x) * 0.5;
    const cp1 = { x: start.x + dist, y: start.y };
    const cp2 = { x: end.x - dist, y: end.y };
    const path = `M ${start.x} ${start.y} C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${end.x} ${end.y}`;
    
    return (
      <g className="mix-blend-screen">
        {/* Layer 1: Wide Glow (Blur) */}
        <path d={path} stroke={color} strokeWidth={12} fill="none" opacity={0.3} filter="blur(6px)" />
        {/* Layer 2: Core Color */}
        <path d={path} stroke={color} strokeWidth={4} fill="none" opacity={0.8} />
        {/* Layer 3: Hot White Center */}
        <path 
          d={path} 
          stroke="white" 
          strokeWidth={1} 
          fill="none" 
          opacity={0.9} 
          strokeDasharray={active ? "5,5" : "none"}
          className="transition-all duration-300"
        />
        {active && <circle r="3" fill="white" filter="drop-shadow(0 0 4px white)">
           <animateMotion dur="1s" repeatCount="indefinite" path={path} />
        </circle>}
      </g>
    );
  };

  const isNodeConnected = (nodeId: string) => {
    return edges.some(e => e.source === nodeId || e.target === nodeId);
  };

  const renderSyncStatus = (node: GraphNode) => {
     const status = node.data.syncStatus || 'synced';
     
     if (status === 'offline_pending') {
         return (
             <div className="absolute -bottom-3 right-4 bg-nexus-800 border border-orange-500/50 rounded-full px-2 py-0.5 text-[9px] text-orange-400 flex items-center gap-1 shadow-lg z-20" title="Changes saved locally. Waiting for network.">
                 <Icon name="Cloud" size={10} className="text-orange-500" />
                 <span>Cached</span>
             </div>
         );
     }
     if (status === 'syncing') {
         return (
             <div className="absolute -bottom-3 right-4 bg-nexus-800 border border-blue-500/50 rounded-full px-2 py-0.5 text-[9px] text-blue-400 flex items-center gap-1 shadow-lg z-20">
                 <Icon name="RefreshCw" size={10} className="animate-spin text-blue-500" />
                 <span>Syncing</span>
             </div>
         );
     }
     return (
         <div className="absolute -bottom-3 right-4 bg-nexus-800 border border-green-500/30 rounded-full px-2 py-0.5 text-[9px] text-green-500/70 flex items-center gap-1 shadow-lg z-20 group-hover:text-green-400 group-hover:border-green-500/80 transition-all">
             <Icon name="CheckCircle" size={10} />
             <span>Synced</span>
         </div>
     );
  };

  return (
    <div className="flex h-full flex-col bg-transparent overflow-hidden relative">
      
      {/* Toolbar */}
      <div className="absolute top-4 left-4 right-4 h-12 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-between px-4 z-20 shadow-2xl">
         <div className="flex items-center gap-1">
           <button onClick={() => setScale(s => Math.min(s + 0.1, 2))} className="p-2 hover:bg-white/10 rounded-full text-gray-300 transition-colors">
             <Icon name="Plus" size={16} />
           </button>
           <button onClick={() => setScale(s => Math.max(s - 0.1, 0.5))} className="p-2 hover:bg-white/10 rounded-full text-gray-300 transition-colors">
             <Icon name="Maximize" size={14} className="scale-75" />
           </button>
           <div className="w-px h-4 bg-white/10 mx-2" />
           <button 
             onClick={() => setShowWires(!showWires)} 
             className={`p-2 rounded-full transition-colors flex items-center gap-2 px-3 ${showWires ? 'bg-blue-500/20 text-blue-400' : 'hover:bg-white/10 text-gray-400'}`}
             title={showWires ? "Hide Connections" : "Show Connections"}
           >
             <Icon name={showWires ? "Eye" : "EyeOff"} size={16} />
             <span className="text-xs font-medium hidden md:block">{showWires ? "Wires Visible" : "Stealth Mode"}</span>
           </button>
         </div>

         <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mask-gradient-x pl-4">
           {(Object.keys(NODE_TEMPLATES) as ServiceType[]).map(type => {
              const tpl = NODE_TEMPLATES[type];
              return (
                <div 
                  key={type}
                  draggable
                  onDragEnd={(e) => {
                    if (canvasRef.current) {
                       const rect = canvasRef.current.getBoundingClientRect();
                       onAddNode(type, {
                         x: (e.clientX - rect.left - panOffset.x) / scale - (NODE_WIDTH / 2),
                         y: (e.clientY - rect.top - panOffset.y) / scale - 20
                       });
                    }
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 cursor-grab active:cursor-grabbing text-xs font-medium text-gray-200 backdrop-blur-md transition-all hover:scale-105"
                >
                   <Icon name={tpl.icon} size={14} className="opacity-70" />
                   {tpl.name}
                </div>
              );
           })}
         </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 relative overflow-hidden">
         {/* Removed local grid background to reveal global 3D grid */}
         <div 
            ref={canvasRef}
            className="w-full h-full cursor-grab active:cursor-grabbing"
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
         >
            <div 
              className="absolute top-0 left-0 origin-top-left transition-transform duration-75 ease-linear"
              style={{ transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${scale})` }}
            >
                {/* Wires Layer */}
                <svg className="overflow-visible absolute top-0 left-0 pointer-events-none z-0">
                  {showWires && edges.map(edge => {
                    const source = nodes.find(n => n.id === edge.source);
                    const target = nodes.find(n => n.id === edge.target);
                    if (!source || !target) return null;
                    
                    const color = getNodeColor(source.data.type);

                    return (
                      <g key={edge.id} className="pointer-events-auto cursor-pointer group" onClick={() => onRemoveEdge(edge.id)}>
                         {renderNeonWire(getOutputPortPos(source), getInputPortPos(target), color)}
                         <circle 
                            cx={(getOutputPortPos(source).x + getInputPortPos(target).x) / 2}
                            cy={(getOutputPortPos(source).y + getInputPortPos(target).y) / 2}
                            r={10}
                            className="fill-black/50 stroke-white/20 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                         />
                         <text 
                            x={(getOutputPortPos(source).x + getInputPortPos(target).x) / 2}
                            y={(getOutputPortPos(source).y + getInputPortPos(target).y) / 2}
                            dy={3}
                            textAnchor="middle"
                            className="fill-white text-[10px] font-bold opacity-0 group-hover:opacity-100 pointer-events-none"
                         >X</text>
                      </g>
                    );
                  })}

                  {/* Dragging Wire */}
                  {wiringStart && (
                    (() => {
                        const startNode = nodes.find(n => n.id === wiringStart);
                        if(!startNode) return null;
                        const color = getNodeColor(startNode.data.type);
                        return renderNeonWire(getOutputPortPos(startNode), mousePos, color, true);
                    })()
                  )}
                </svg>

                {/* Nodes Layer */}
                {nodes.map(node => {
                  const tpl = NODE_TEMPLATES[node.data.type];
                  const color = getNodeColor(node.data.type);
                  const connected = isNodeConnected(node.id);
                  const isHovered = hoveredNode === node.id;
                  
                  // Dynamic styles based on node type
                  const borderStyle = connected 
                    ? { borderColor: `${color}66` } // 40% opacity
                    : { borderColor: 'rgba(255,255,255,0.1)' };
                  
                  const glowStyle = connected
                    ? { boxShadow: `0 0 20px ${color}20, inset 0 0 0 1px ${color}40` }
                    : {};

                  return (
                    <div
                      key={node.id}
                      style={{ 
                        transform: `translate(${node.position.x}px, ${node.position.y}px)`,
                        width: NODE_WIDTH
                      }}
                      className="absolute z-10 select-none group"
                      onMouseEnter={() => setHoveredNode(node.id)}
                      onMouseLeave={() => setHoveredNode(null)}
                    >
                      <div 
                         className="rounded-2xl backdrop-blur-xl bg-[#0f172a]/80 flex flex-col overflow-visible relative transition-all duration-300 border"
                         style={{ ...borderStyle, ...glowStyle }}
                         onMouseDown={(e) => handleMouseDown(e, node.id)}
                         onDoubleClick={() => onSelectNode(node)}
                      >
                         {/* Quick Preview Tooltip */}
                         {isHovered && <NodePreviewTooltip node={node} />}

                         {/* Folder Tab Header */}
                         <div className="absolute -top-8 left-0 h-8 flex items-end">
                            <div 
                              className="h-full px-4 rounded-t-xl bg-[#0f172a]/90 border-t border-x flex items-center gap-2 backdrop-blur-md relative z-10"
                              style={{ borderColor: connected ? `${color}40` : 'rgba(255,255,255,0.1)' }}
                            >
                                <Icon name={tpl.icon} size={14} style={{ color: color }} />
                                <span className="text-xs font-bold text-gray-200 tracking-wide">{node.data.label}</span>
                                <button className="ml-2 p-1 hover:bg-white/10 rounded text-gray-500 hover:text-white">
                                    <Icon name="MoreVertical" size={10} />
                                </button>
                            </div>
                         </div>

                         {/* Disconnected Indicator */}
                         {!connected && (
                             <div className="absolute -top-6 right-0 text-[10px] text-gray-600 flex items-center gap-1 bg-black/50 px-2 py-0.5 rounded-full border border-white/5">
                                 <Icon name="Link2Off" size={10} />
                                 <span className="opacity-0 group-hover:opacity-100 transition-opacity">Disconnected</span>
                             </div>
                         )}

                         {/* Body */}
                         <div className="h-[80px] p-4 flex items-center justify-between relative">
                             {/* Content confined within */}
                             <div className="w-full h-full rounded-lg bg-black/40 border border-white/5 flex items-center justify-center relative overflow-hidden group/inner">
                                  {connected && (
                                    <div 
                                      className="absolute inset-0 opacity-10 animate-[pulse_3s_infinite]"
                                      style={{ backgroundColor: color }}
                                    />
                                  )}
                                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest relative z-10">{node.data.type}</span>
                             </div>

                             {/* Plugs */}
                             <div 
                                className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#1e293b] border border-gray-600 shadow-inner flex items-center justify-center cursor-crosshair hover:border-white group/plug"
                                onMouseUp={(e) => finishWiring(e, node.id)}
                             >
                                 <div className="w-2 h-2 rounded-full bg-black" />
                                 <div className="absolute left-full ml-2 px-2 py-1 bg-black text-white text-[9px] rounded opacity-0 group-hover/plug:opacity-100 pointer-events-none whitespace-nowrap z-20">Input</div>
                             </div>

                             <div 
                                className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gradient-to-b from-gray-600 to-gray-800 border border-white/20 shadow-lg flex items-center justify-center cursor-crosshair hover:brightness-125 group/plug"
                                onMouseDown={(e) => startWiring(e, node.id)}
                                style={{ boxShadow: `0 0 10px ${color}40` }}
                             >
                                 <div className="w-3 h-3 rounded-full border-2" style={{ borderColor: color, backgroundColor: `${color}40` }} />
                                 <div className="absolute right-full mr-2 px-2 py-1 bg-black text-white text-[9px] rounded opacity-0 group-hover/plug:opacity-100 pointer-events-none whitespace-nowrap z-20">Output</div>
                             </div>

                             <button 
                                onClick={(e) => { e.stopPropagation(); onRemoveNode(node.id); }}
                                className="absolute top-2 right-2 p-1 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                             >
                                 <Icon name="Trash2" size={12} />
                             </button>
                         </div>

                         {/* Sync Badge */}
                         {renderSyncStatus(node)}

                      </div>
                    </div>
                  );
                })}
            </div>
         </div>
      </div>
    </div>
  );
};

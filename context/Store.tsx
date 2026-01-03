
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Project, ServiceType, GraphNode, GraphEdge, NotebookCell, SyncStatus, NodeData } from '../types';
import { NODE_TEMPLATES, MOCK_PROJECT_ID, createNode } from '../constants';
import { v4 as uuidv4 } from 'uuid';
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";

interface StoreContextType {
  projects: Project[];
  currentProjectId: string | null;
  setCurrentProjectId: (id: string) => void;
  createProject: (name: string, description: string) => void;
  deleteProject: (id: string) => void;
  getProject: (id: string) => Project | undefined;
  
  // Graph Actions
  addNodeToProject: (projectId: string, type: ServiceType, position: {x: number, y: number}) => void;
  updateNodePosition: (projectId: string, nodeId: string, position: {x: number, y: number}) => void;
  updateNodeData: (projectId: string, nodeId: string, updates: Partial<NodeData>) => void;
  removeNode: (projectId: string, nodeId: string) => void;
  connectNodes: (projectId: string, sourceId: string, targetId: string) => void;
  removeEdge: (projectId: string, edgeId: string) => void;
  updateNotebookContent: (projectId: string, nodeId: string, cells: NotebookCell[]) => void;
  
  // Sync Status
  isOnline: boolean;
  toggleOnlineStatus: () => void;
  pendingSyncCount: number;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // --- Convex Hooks ---
  // We use the "projects" table. If the backend isn't ready, this might be undefined.
  const remoteProjects = useQuery(api.projects.get);
  const createProjectMutation = useMutation(api.projects.create);
  const updateGraphMutation = useMutation(api.projects.updateGraph);
  const deleteProjectMutation = useMutation(api.projects.remove);

  // --- Local State ---
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  
  // We maintain a local cache of projects to support optimistic UI updates and "Offline Mode" simulation
  // When remoteProjects updates (from Convex), we sync it to localProjects.
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    if (remoteProjects) {
      // Map Convex _id to our app's id property
      const mapped = remoteProjects.map((p: any) => ({
        ...p,
        id: p._id,
      }));
      setProjects(mapped);
    }
  }, [remoteProjects]);

  // Helper to sync changes to backend
  const syncProjectToBackend = (project: Project) => {
    if (!isOnline) return; // Skip if "Offline" mode toggle is active
    
    updateGraphMutation({
      id: project.id as Id<"projects">,
      nodes: project.nodes,
      edges: project.edges,
      lastModified: new Date().toISOString()
    }).catch(err => console.error("Failed to sync to Convex:", err));
  };

  const toggleOnlineStatus = () => setIsOnline(prev => !prev);

  // --- Actions ---

  const createProject = async (name: string, description: string) => {
    const newProjectData = {
      name,
      description,
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      nodes: [],
      edges: []
    };

    // Optimistic Update
    const tempId = uuidv4(); // Temporary ID until real one comes back
    const optimisticProject = { ...newProjectData, id: tempId };
    setProjects(prev => [optimisticProject, ...prev]);
    setCurrentProjectId(tempId);

    // Real Mutation
    if (isOnline) {
      try {
        const realId = await createProjectMutation(newProjectData);
        // Replace temp project with real one
        setProjects(prev => prev.map(p => p.id === tempId ? { ...p, id: realId } : p));
        setCurrentProjectId(realId);
      } catch (e) {
        console.error("Create project failed", e);
      }
    }
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    if (currentProjectId === id) setCurrentProjectId(null);
    if (isOnline) deleteProjectMutation({ id: id as Id<"projects"> });
  };

  const getProject = (id: string) => projects.find(p => p.id === id);

  // --- Graph Modifiers (With Debounced Sync Logic Implied) ---
  
  const updateProjectState = (projectId: string, modifier: (p: Project) => Project) => {
    setProjects(prev => {
      const next = prev.map(p => {
        if (p.id !== projectId) return p;
        const updated = modifier(p);
        // Trigger Side Effect (Sync)
        // Note: In a production app, we would debounce this call to avoid spamming the socket.
        // For now, we call it directly which is fine for Convex's websocket architecture.
        syncProjectToBackend(updated);
        return updated;
      });
      return next;
    });
  };

  const addNodeToProject = (projectId: string, type: ServiceType, position: {x: number, y: number}) => {
    const node = createNode(type, position);
    node.data.syncStatus = 'synced'; // With Convex, we are "live"
    
    updateProjectState(projectId, p => ({
      ...p,
      nodes: [...p.nodes, node],
      lastModified: new Date().toISOString()
    }));
  };

  const updateNodePosition = (projectId: string, nodeId: string, position: {x: number, y: number}) => {
    updateProjectState(projectId, p => ({
      ...p,
      nodes: p.nodes.map(n => n.id === nodeId ? { ...n, position } : n)
    }));
  };

  const updateNodeData = (projectId: string, nodeId: string, updates: Partial<NodeData>) => {
    updateProjectState(projectId, p => ({
      ...p,
      nodes: p.nodes.map(n => n.id === nodeId ? { ...n, data: { ...n.data, ...updates } } : n),
      lastModified: new Date().toISOString()
    }));
  };

  const removeNode = (projectId: string, nodeId: string) => {
    updateProjectState(projectId, p => ({
      ...p,
      nodes: p.nodes.filter(n => n.id !== nodeId),
      edges: p.edges.filter(e => e.source !== nodeId && e.target !== nodeId)
    }));
  };

  const connectNodes = (projectId: string, sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    updateProjectState(projectId, p => {
      if (p.edges.find(e => e.source === sourceId && e.target === targetId)) return p;
      return {
        ...p,
        edges: [...p.edges, { id: uuidv4(), source: sourceId, target: targetId }]
      };
    });
  };

  const removeEdge = (projectId: string, edgeId: string) => {
    updateProjectState(projectId, p => ({
      ...p,
      edges: p.edges.filter(e => e.id !== edgeId)
    }));
  };

  const updateNotebookContent = (projectId: string, nodeId: string, cells: NotebookCell[]) => {
    updateProjectState(projectId, p => ({
      ...p,
      nodes: p.nodes.map(n => {
        if (n.id !== nodeId) return n;
        return { ...n, data: { ...n.data, notebookContent: cells, syncStatus: 'synced' } };
      }),
      lastModified: new Date().toISOString()
    }));
  };

  return (
    <StoreContext.Provider value={{
      projects,
      currentProjectId,
      setCurrentProjectId,
      createProject,
      deleteProject,
      getProject,
      addNodeToProject,
      updateNodePosition,
      updateNodeData,
      removeNode,
      connectNodes,
      removeEdge,
      updateNotebookContent,
      isOnline,
      toggleOnlineStatus,
      pendingSyncCount: 0 // Convex handles the queue
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
};


export type ServiceType = 
  | 'GEMINI' 
  | 'OPENAI' 
  | 'WOLFRAM' 
  | 'KAGGLE' 
  | 'DATABRICKS' 
  | 'JUPYTER' 
  | 'NOTEBOOKLM'
  | 'PRESENTATION'
  | 'PROJECT_LINK';

export interface ServiceConfig {
  apiKey?: string;
  endpoint?: string;
  model?: string;
  isEnabled?: boolean;
}

export interface NotebookCell {
  id: string;
  type: 'code' | 'markdown' | 'ai-prompt' | 'video';
  content: string;
  output?: string;
  isExecuting?: boolean;
}

export interface PresentationSlide {
  id: string;
  sourceNodeId: string;
  title: string;
  content: string;
  type: 'text' | 'image' | 'code' | 'audio' | 'list' | 'video';
  notes?: string;
  section?: string; // Grouping (e.g., "Morning Session", "Data Analysis")
}

export type SyncStatus = 'synced' | 'syncing' | 'offline_pending' | 'error';

// Graph Architecture
export interface NodeData {
  label: string;
  type: ServiceType;
  config: ServiceConfig;
  notebookContent?: NotebookCell[]; // Only present if type is a notebook variant
  presentationSlides?: PresentationSlide[]; // Only present if type is PRESENTATION
  syncStatus?: SyncStatus;
  lastSyncedAt?: string;
  linkedProjectId?: string; // For PROJECT_LINK type
}

export interface GraphNode {
  id: string;
  position: { x: number; y: number };
  data: NodeData;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  lastModified: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export enum ModelType {
  GEMINI_FLASH = 'gemini-3-flash-preview',
  GEMINI_PRO = 'gemini-3-pro-preview',
}

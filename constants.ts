
import { ServiceType, GraphNode } from './types';
import { v4 as uuidv4 } from 'uuid';

export const NODE_TEMPLATES: Record<ServiceType, { 
  name: string; 
  icon: string; 
  description: string; 
  category: 'AI' | 'DATA' | 'PRES' | 'WORKFLOW'; 
  defaultData: any 
}> = {
  GEMINI: {
    name: 'Google Gemini',
    icon: 'Sparkles',
    description: 'Generative AI Model',
    category: 'AI',
    defaultData: { config: { model: 'gemini-3-flash-preview' }, syncStatus: 'synced' }
  },
  OPENAI: {
    name: 'ChatGPT',
    icon: 'Bot',
    description: 'Conversational AI',
    category: 'AI',
    defaultData: { config: {}, syncStatus: 'synced' }
  },
  WOLFRAM: {
    name: 'Wolfram Alpha',
    icon: 'Sigma',
    description: 'Computational Engine',
    category: 'DATA',
    defaultData: { config: {}, syncStatus: 'synced' }
  },
  KAGGLE: {
    name: 'Kaggle Kernel',
    icon: 'Database',
    description: 'Dataset Source',
    category: 'DATA',
    defaultData: { config: {}, syncStatus: 'synced' }
  },
  DATABRICKS: {
    name: 'Databricks',
    icon: 'Server',
    description: 'Spark Cluster',
    category: 'DATA',
    defaultData: { config: {}, syncStatus: 'synced' }
  },
  JUPYTER: {
    name: 'Jupyter Notebook',
    icon: 'FileCode',
    description: 'Interactive Python',
    category: 'DATA',
    defaultData: { 
      syncStatus: 'synced',
      notebookContent: [
        { id: uuidv4(), type: 'markdown', content: '# New Notebook\nConnected to the Nexus Graph.' }
      ]
    }
  },
  NOTEBOOKLM: {
    name: 'NotebookLM',
    icon: 'BookOpen',
    description: 'Research Assistant',
    category: 'AI',
    defaultData: { config: {}, syncStatus: 'synced' }
  },
  PRESENTATION: {
    name: 'Presentation Deck',
    icon: 'MonitorPlay',
    description: 'Slide Compiler & View',
    category: 'PRES',
    defaultData: { 
      presentationSlides: [],
      syncStatus: 'synced'
    }
  },
  PROJECT_LINK: {
    name: 'Project Link',
    icon: 'Share2',
    description: 'External Dependency',
    category: 'WORKFLOW',
    defaultData: {
      syncStatus: 'synced',
      linkedProjectId: null
    }
  }
};

export const MOCK_PROJECT_ID = 'proj_default_123';

// Helper to create a new node
export const createNode = (type: ServiceType, position: {x: number, y: number}): GraphNode => {
  return {
    id: uuidv4(),
    position,
    data: {
      type,
      label: NODE_TEMPLATES[type].name,
      ...NODE_TEMPLATES[type].defaultData,
      lastSyncedAt: new Date().toISOString()
    }
  };
};

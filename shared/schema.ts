// Shared schema types for Stack AI
// This file contains types and configurations shared between frontend and backend

export interface ComponentType {
  id: string;
  type: 'userQuery' | 'knowledgeBase' | 'llmEngine' | 'output';
  label: string;
  description: string;
  icon: string;
  color: string;
  gradient: string;
}

export interface NodeConfiguration {
  userQuery?: {
    inputMethod: 'chat' | 'form';
  };
  knowledgeBase?: {
    embeddingModel: string;
    vectorStore: string;
    chunkSize: number;
    topK: number;
  };
  llmEngine?: {
    model: 'gpt-4' | 'gpt-3.5-turbo' | 'gemini';
    useWebSearch: boolean;
    customPrompt?: string;
    temperature?: number;
  };
  output?: {
    interface: 'chat' | 'text';
    format: 'markdown' | 'plain';
  };
}

export const DEFAULT_CONFIGURATIONS: NodeConfiguration = {
  userQuery: {
    inputMethod: 'chat',
  },
  knowledgeBase: {
    embeddingModel: 'text-embedding-ada-002',
    vectorStore: 'ChromaDB',
    chunkSize: 1000,
    topK: 5,
  },
  llmEngine: {
    model: 'gpt-4',
    useWebSearch: false,
    temperature: 0.7,
  },
  output: {
    interface: 'chat',
    format: 'markdown',
  },
};

export const COMPONENT_TYPES: ComponentType[] = [
  {
    id: 'userQuery',
    type: 'userQuery',
    label: 'User Query',
    description: 'Accepts user input queries and serves as the entry point for the workflow',
    icon: 'fas fa-keyboard',
    color: 'blue',
    gradient: 'from-blue-50 to-blue-100',
  },
  {
    id: 'knowledgeBase',
    type: 'knowledgeBase',
    label: 'KnowledgeBase',
    description: 'Upload documents, extract text, generate embeddings, and retrieve relevant context',
    icon: 'fas fa-database',
    color: 'green',
    gradient: 'from-green-50 to-green-100',
  },
  {
    id: 'llmEngine',
    type: 'llmEngine',
    label: 'LLM Engine',
    description: 'Process queries with OpenAI GPT or Gemini, includes web search capabilities',
    icon: 'fas fa-brain',
    color: 'purple',
    gradient: 'from-purple-50 to-purple-100',
  },
  {
    id: 'output',
    type: 'output',
    label: 'Output',
    description: 'Display final responses in a chat interface with follow-up support',
    icon: 'fas fa-comment-dots',
    color: 'orange',
    gradient: 'from-orange-50 to-orange-100',
  },
];

// Workflow types
export interface WorkflowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: {
    label: string;
    type: string;
    configuration: any;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
}

export interface Workflow {
  id?: string;
  name: string;
  description?: string;
  config: {
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
  };
  user_id?: string;
  created_at?: string;
  updated_at?: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// User types
export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

// Document types
export interface Document {
  id: string;
  filename: string;
  content: string;
  user_id: string;
  created_at: string;
}

// Chat types
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface ChatRequest {
  message: string;
  context?: string;
}

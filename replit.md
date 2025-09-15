# Overview

This is a No-Code/Low-Code web application that enables users to visually create and interact with intelligent workflows using a drag-and-drop interface. The application consists of four core workflow components: User Query (entry point), KnowledgeBase (document processing and embeddings), LLM Engine (AI processing with web search), and Output (chat interface). Users build workflows by connecting these components in a flow and can then interact with their created workflows through a chat interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with React using TypeScript and styled with Tailwind CSS and shadcn/ui components. It uses Wouter for client-side routing and TanStack Query for server state management. The core interface is a workflow builder with three main sections: a component library sidebar for dragging workflow components, a main canvas for building flows (powered by React Flow), and a configuration panel for setting up component parameters. The application also features a chat modal for interacting with completed workflows.

## Backend Architecture
The backend uses Express.js with TypeScript, implementing a RESTful API pattern. It features a modular service layer including DocumentProcessor for file handling and text extraction, EmbeddingService for generating and storing vector embeddings, LLMService for AI interactions with OpenAI GPT and Gemini models, and WorkflowExecutor for orchestrating the execution of user-built workflows. The application supports in-memory storage via MemStorage class with plans for PostgreSQL integration through Drizzle ORM.

## Database Design
The schema includes five main entities: users (authentication), workflows (storing node/edge configurations and validation status), documents (file metadata and extracted text), chatSessions (conversation history), and executionLogs (workflow execution tracking). The workflows table stores the visual flow as JSON objects containing nodes and edges, while supporting real-time validation of workflow connectivity.

## AI Integration Strategy
The system integrates with OpenAI's embedding API for document vectorization and supports both GPT models and Gemini for text generation. It includes web search capabilities through SerpAPI/Brave and features a hybrid approach where users can configure custom prompts, enable web search, and combine knowledge base context with real-time information retrieval.

## File Processing Pipeline
Document processing supports PDF and TXT files with plans for DOC/DOCX. The pipeline includes upload handling with Multer, text extraction, intelligent chunking with configurable overlap, embedding generation and storage, and vector similarity search for context retrieval during query processing.

## Workflow Execution Engine
The execution engine validates workflow structure ensuring proper node connections, processes queries through the defined flow sequence, maintains execution logs for debugging, and returns formatted responses with source attribution. Each component type has specific input/output interfaces that must be properly connected for valid workflow execution.

# External Dependencies

## Core Framework Dependencies
- **Express.js**: Backend web framework for RESTful API
- **React**: Frontend library with TypeScript support
- **Vite**: Development server and build tool with HMR
- **Drizzle ORM**: Database toolkit for PostgreSQL (configured for future use)
- **@neondatabase/serverless**: PostgreSQL driver for Neon database

## UI and Styling
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library based on Radix UI
- **Radix UI**: Unstyled, accessible UI primitives
- **React Flow**: Node-based workflow editor and visualization

## State Management and Data Fetching
- **TanStack Query**: Server state management and caching
- **Wouter**: Lightweight client-side routing
- **React Hook Form**: Form state management and validation

## AI and ML Services
- **OpenAI API**: Embeddings generation and GPT model access
- **Gemini API**: Alternative LLM provider support
- **SerpAPI/Brave Search**: Web search integration for real-time information

## File Processing
- **Multer**: File upload middleware for Express
- **PyMuPDF**: PDF text extraction (planned integration)
- **File system APIs**: Local file storage and processing

## Development and Build Tools
- **TypeScript**: Type safety across the full stack
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit integrations**: Development environment plugins and banner
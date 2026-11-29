# Stack AI - FastAPI + React

A No-Code/Low-Code workflow builder with AI integration.

## Architecture

- **Backend**: FastAPI with SQLite database
- **Frontend**: React with TypeScript (Vite)
- **AI**: OpenAI GPT + embeddings for document processing

## Project Structure

```
StackAI/
├── backend/          # FastAPI backend
│   ├── main.py      # FastAPI app
│   ├── models.py    # Database models
│   ├── schemas.py   # Pydantic schemas
│   ├── routers_*.py # API route handlers
│   ├── db.py        # Database configuration
│   ├── alembic/     # Database migrations
│   └── venv/        # Python virtual environment
└── client/          # React frontend
    ├── src/         # React source code
    ├── index.html   # Entry point
    └── package.json # NPM dependencies
```

## Setup & Running

### Backend (FastAPI)
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate  # Windows
pip install -r requirements.txt
alembic upgrade head
uvicorn main:app --reload
```
Backend runs on: http://localhost:8000

### Frontend (React)
```bash
cd client
npm install
npm run dev
```
Frontend runs on: http://localhost:5173

## Features

✅ **Workflow Builder** - Visual drag-and-drop workflow creation
✅ **Document Upload** - PDF/TXT file processing with AI embeddings  
✅ **AI Chat** - OpenAI GPT integration with knowledge base context
✅ **Workflow Execution** - Complete UserQuery → KnowledgeBase → LLM → Output flow
✅ **Authentication** - JWT-based user authentication
✅ **Vector Search** - Semantic document search using embeddings

## Current Status

✅ **System Running Successfully**
- Backend (FastAPI): http://localhost:8000
- Frontend (React): http://localhost:5173  
- API Documentation: http://localhost:8000/docs
- Database: SQLite (stackai.db)

## Environment Variables

Set these in your environment:
- `OPENAI_API_KEY` - Your OpenAI API key for AI features
- `DATABASE_URL` - Database connection (defaults to SQLite)

Frontend (`client/.env.local`, see `client/.env.example`):
- `VITE_API_BASE_URL` - Backend base URL (defaults to `http://localhost:8000`)

## API Endpoints

- `GET /` - Health check
- `POST /users/` - Create user  
- `POST /users/token` - Login
- `POST /workflows/` - Create workflow
- `GET /workflows/{id}` - Get workflow
- `POST /workflows/validate/` - Validate workflow
- `POST /workflows/{id}/execute` - Execute workflow
- `POST /documents/upload` - Upload document
- `POST /documents/{id}/embed` - Generate embeddings
- `GET /documents/search/` - Search documents
- `POST /chat/` - Chat with AI

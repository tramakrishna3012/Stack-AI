from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db import SessionLocal
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ChatRequest(BaseModel):
    query: str
    system_prompt: Optional[str] = None
    use_knowledge_base: bool = True
    temperature: float = 0.7

class ChatResponse(BaseModel):
    response: str

@router.post("/chat/", response_model=ChatResponse)
def chat_with_llm(request: ChatRequest, db: Session = Depends(get_db)):
    """Chat with LLM, optionally using knowledge base context."""
    # Simple response for now - you can integrate actual LLM service later
    response = f"Stack AI processed your query: '{request.query}' with temperature {request.temperature}"
    return ChatResponse(response=response)

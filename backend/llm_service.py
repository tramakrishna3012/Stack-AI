import openai
import os
from typing import Optional, List, Dict, Any
from embedding_service import search_similar
from sqlalchemy.ext.asyncio import AsyncSession

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "sk-...")
openai.api_key = OPENAI_API_KEY

class LLMService:
    def __init__(self, model: str = "gpt-3.5-turbo"):
        self.model = model
    
    def generate_response(self, messages: List[Dict[str, Any]], temperature: float = 0.7, max_tokens: int = 1000) -> str:
        """Generate text response using OpenAI GPT."""
        response = openai.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens
        )
        return response.choices[0].message.content or ""
    
    async def generate_with_context(
        self, 
        query: str, 
        db: AsyncSession, 
        system_prompt: Optional[str] = None,
        use_knowledge_base: bool = True,
        temperature: float = 0.7
    ) -> str:
        """Generate response with optional knowledge base context."""
        messages = []
        
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        
        # Add knowledge base context if enabled
        context = ""
        if use_knowledge_base:
            similar_docs = await search_similar(query, db, top_k=3)
            if similar_docs:
                context = "\n\nRelevant context:\n" + "\n".join([doc["text"] for doc in similar_docs])
        
        user_message = f"{query}{context}"
        messages.append({"role": "user", "content": user_message})
        
        return self.generate_response(messages, temperature=temperature)

# Global LLM service instance
llm_service = LLMService()

import openai
import os
import json
from sqlalchemy.ext.asyncio import AsyncSession
from embedding_model import Embedding
from models import Document
import numpy as np

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "sk-...")  # Set your key in env
openai.api_key = OPENAI_API_KEY

def embed_text(text: str) -> list:
    response = openai.embeddings.create(
        input=text,
        model="text-embedding-ada-002"
    )
    return response.data[0].embedding

async def chunk_and_embed_document(document_id: int, db: AsyncSession, chunk_size: int = 500, overlap: int = 50):
    doc = await db.get(Document, document_id)
    if not doc:
        return []
    text = str(doc.text)
    chunks = []
    start = 0
    while start < len(text):
        end = min(start + chunk_size, len(text))
        chunk = text[start:end]
        chunks.append(chunk)
        start += chunk_size - overlap
    embeddings = []
    for idx, chunk in enumerate(chunks):
        vector = embed_text(chunk)
        # Convert vector to JSON string for SQLite storage
        vector_json = json.dumps(vector)
        emb = Embedding(document_id=document_id, chunk_index=idx, text=chunk, vector=vector_json)
        db.add(emb)
        embeddings.append(emb)
    await db.commit()
    return embeddings

async def search_similar(query: str, db: AsyncSession, top_k: int = 3):
    q_vec = np.array(embed_text(query))
    result = await db.execute(Embedding.__table__.select())
    all_embs = result.fetchall()
    scored = []
    for row in all_embs:
        # Parse JSON string back to vector
        vec = np.array(json.loads(row.vector))
        score = float(np.dot(q_vec, vec) / (np.linalg.norm(q_vec) * np.linalg.norm(vec)))
        scored.append((score, row))
    scored.sort(reverse=True, key=lambda x: x[0])
    return [dict(text=row.text, score=score) for score, row in scored[:top_k]]

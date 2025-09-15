from sqlalchemy import Column, Integer, String, Text, ForeignKey
from db import Base

class Embedding(Base):
    __tablename__ = "embeddings"
    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False)
    chunk_index = Column(Integer, nullable=False)
    text = Column(String, nullable=False)
    vector = Column(Text, nullable=False)  # Store as JSON string for SQLite

import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Use SQLite for development - simpler setup  
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./data/stackai.db")

engine = create_engine(DATABASE_URL, echo=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


from embedding_model import Embedding

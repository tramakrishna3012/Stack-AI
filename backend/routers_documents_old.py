from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from db import SessionLocal
from models import Document
from schemas import DocumentCreate, DocumentOut
from fastapi import Query
import os
import tempfile

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/documents/", response_model=DocumentOut)
def create_document(document: DocumentCreate, db: Session = Depends(get_db)):
    new_doc = Document(filename=document.filename, text=document.text)
    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)
    return new_doc

@router.post("/documents/upload", response_model=DocumentOut)
def upload_document(file: UploadFile = File(...), db: Session = Depends(get_db)):
    # Save file to temp
    suffix = os.path.splitext(file.filename)[1].lower()
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name
    text = ""
    if suffix == ".pdf":
        try:
            reader = PdfReader(tmp_path)
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        except Exception as e:
            os.unlink(tmp_path)
            raise HTTPException(status_code=400, detail=f"PDF extraction failed: {e}")
    elif suffix == ".txt":
        with open(tmp_path, "r", encoding="utf-8") as f:
            text = f.read()
    else:
        os.unlink(tmp_path)
        raise HTTPException(status_code=400, detail="Only PDF and TXT files supported.")
    os.unlink(tmp_path)
    if not text.strip():
        raise HTTPException(status_code=400, detail="No text extracted from file.")
    new_doc = Document(filename=file.filename, text=text)
    db.add(new_doc)
    await db.commit()
    await db.refresh(new_doc)
    return new_doc

@router.get("/documents/{document_id}", response_model=DocumentOut)
async def get_document(document_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Document).where(Document.id == document_id))
    doc = result.scalar()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc

# --- Embedding and Search Endpoints ---
@router.post("/documents/{document_id}/embed")
async def embed_document(document_id: int, db: AsyncSession = Depends(get_db)):
    """Chunk and embed a document, storing vectors in DB."""
    result = await chunk_and_embed_document(document_id, db)
    return {"embedded_chunks": len(result)}

@router.get("/documents/search/")
async def search_documents(query: str = Query(...), db: AsyncSession = Depends(get_db)):
    """Semantic search over all document chunks."""
    results = await search_similar(query, db)
    return {"results": results}

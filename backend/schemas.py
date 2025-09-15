from pydantic import BaseModel, EmailStr
from typing import Optional, Any
from datetime import datetime

class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    email: EmailStr
    created_at: datetime
    class Config:
        from_attributes = True

class WorkflowCreate(BaseModel):
    name: str
    config: Any

class WorkflowOut(BaseModel):
    id: int
    name: str
    config: Any
    created_at: datetime
    class Config:
        from_attributes = True

class DocumentCreate(BaseModel):
    filename: str
    text: str

class DocumentOut(BaseModel):
    id: int
    filename: str
    text: str
    created_at: datetime
    class Config:
        from_attributes = True

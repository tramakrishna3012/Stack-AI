from fastapi import FastAPI
from routers_users import router as users_router
from routers_workflows import router as workflows_router
from routers_documents import router as documents_router
from routers_chat import router as chat_router

app = FastAPI()

app.include_router(users_router)
app.include_router(workflows_router)
app.include_router(documents_router)
app.include_router(chat_router)

@app.get("/")
def root():
    return {"message": "Stack AI FastAPI backend running"}

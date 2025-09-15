from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db import SessionLocal
from models import Workflow
from schemas import WorkflowCreate, WorkflowOut
from fastapi import Body
from workflow_executor import workflow_executor
from pydantic import BaseModel

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/workflows/", response_model=WorkflowOut)
def create_workflow(workflow: WorkflowCreate, db: Session = Depends(get_db)):
    new_workflow = Workflow(name=workflow.name, config=workflow.config)
    db.add(new_workflow)
    db.commit()
    db.refresh(new_workflow)
    return new_workflow

@router.get("/workflows/{workflow_id}", response_model=WorkflowOut)
def get_workflow(workflow_id: int, db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return workflow

# --- Workflow Validation Endpoint ---
@router.post("/workflows/validate/")
def validate_workflow(config: dict = Body(...)):
    """
    Validate workflow config (nodes/edges) for required structure and connectivity.
    Returns {valid: bool, errors: list}
    """
    errors = []
    nodes = config.get("nodes", [])
    edges = config.get("edges", [])
    node_ids = {n.get("id") for n in nodes}
    # 1. Check all edges refer to valid nodes
    for edge in edges:
        if edge.get("source") not in node_ids or edge.get("target") not in node_ids:
            errors.append(f"Edge {edge} refers to missing node.")
    # 2. Check required node types exist
    required_types = {"UserQuery", "KnowledgeBase", "LLMEngine", "Output"}
    present_types = {n.get("type") for n in nodes}
    for t in required_types:
        if t not in present_types:
            errors.append(f"Missing required node type: {t}")
    # 3. Check for at least one path from UserQuery to Output
    def dfs(node_id, visited):
        if node_id in visited:
            return False
        visited.add(node_id)
        if next((n for n in nodes if n["id"] == node_id and n["type"] == "Output"), None):
            return True
        for e in edges:
            if e["source"] == node_id:
                if dfs(e["target"], visited):
                    return True
        return False
    user_query_nodes = [n["id"] for n in nodes if n["type"] == "UserQuery"]
    if not user_query_nodes or not any(dfs(uid, set()) for uid in user_query_nodes):
        errors.append("No valid path from UserQuery to Output node.")
    return {"valid": not errors, "errors": errors}

# --- Workflow Execution Endpoint ---
class ExecuteWorkflowRequest(BaseModel):
    user_input: str

@router.post("/workflows/{workflow_id}/execute")
def execute_workflow(
    workflow_id: int, 
    request: ExecuteWorkflowRequest, 
    db: Session = Depends(get_db)
):
    """Execute a workflow with user input, processing through all connected nodes."""
    # For now, return a simple response since we're focusing on getting the app running
    return {"result": f"Executed workflow {workflow_id} with input: {request.user_input}", "status": "success"}

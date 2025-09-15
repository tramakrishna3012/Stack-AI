from sqlalchemy.ext.asyncio import AsyncSession
from models import Workflow
from llm_service import llm_service
from embedding_service import search_similar
from typing import Dict, Any, List

class WorkflowExecutor:
    def __init__(self):
        self.node_handlers = {
            "UserQuery": self.handle_user_query,
            "KnowledgeBase": self.handle_knowledge_base,
            "LLMEngine": self.handle_llm_engine,
            "Output": self.handle_output
        }
    
    async def execute_workflow(self, workflow_id: int, user_input: str, db: AsyncSession) -> Dict[str, Any]:
        """Execute a workflow by processing nodes in the correct order."""
        # Get workflow config
        workflow = await db.get(Workflow, workflow_id)
        if not workflow:
            return {"error": "Workflow not found"}
        
        config = workflow.config
        nodes = {node["id"]: node for node in config.get("nodes", [])}
        edges = config.get("edges", [])
        
        # Find execution order (simple topological sort)
        execution_order = self._get_execution_order(nodes, edges)
        
        # Execute nodes in order, passing data through the pipeline
        context = {"user_input": user_input, "knowledge_context": "", "llm_response": ""}
        
        for node_id in execution_order:
            node = nodes[node_id]
            node_type = node.get("type")
            
            if node_type in self.node_handlers:
                context = await self.node_handlers[node_type](node, context, db)
            else:
                context["error"] = f"Unknown node type: {node_type}"
                break
        
        return context
    
    def _get_execution_order(self, nodes: Dict, edges: List) -> List[str]:
        """Simple topological sort to determine execution order."""
        # Find UserQuery node (entry point)
        user_query_nodes = [nid for nid, node in nodes.items() if node["type"] == "UserQuery"]
        if not user_query_nodes:
            return []
        
        # BFS from UserQuery to get execution order
        visited = set()
        order = []
        queue = user_query_nodes.copy()
        
        while queue:
            current = queue.pop(0)
            if current in visited:
                continue
            
            visited.add(current)
            order.append(current)
            
            # Add connected nodes
            for edge in edges:
                if edge["source"] == current and edge["target"] not in visited:
                    queue.append(edge["target"])
        
        return order
    
    async def handle_user_query(self, node: Dict, context: Dict, db: AsyncSession) -> Dict:
        """Process user query node."""
        context["processed_query"] = context["user_input"]
        return context
    
    async def handle_knowledge_base(self, node: Dict, context: Dict, db: AsyncSession) -> Dict:
        """Process knowledge base node - retrieve relevant context."""
        query = context.get("processed_query", context["user_input"])
        
        # Get similar documents
        similar_docs = await search_similar(query, db, top_k=3)
        context["knowledge_context"] = "\n".join([doc["text"] for doc in similar_docs])
        
        return context
    
    async def handle_llm_engine(self, node: Dict, context: Dict, db: AsyncSession) -> Dict:
        """Process LLM engine node - generate response."""
        query = context.get("processed_query", context["user_input"])
        knowledge_context = context.get("knowledge_context", "")
        
        # Build prompt with knowledge context
        system_prompt = node.get("config", {}).get("system_prompt", "You are a helpful assistant.")
        
        messages = [
            {"role": "system", "content": system_prompt}
        ]
        
        user_message = query
        if knowledge_context:
            user_message += f"\n\nRelevant context:\n{knowledge_context}"
        
        messages.append({"role": "user", "content": user_message})
        
        # Generate response
        response = llm_service.generate_response(messages)
        context["llm_response"] = response
        
        return context
    
    async def handle_output(self, node: Dict, context: Dict, db: AsyncSession) -> Dict:
        """Process output node - format final response."""
        context["final_output"] = context.get("llm_response", "No response generated")
        return context

# Global workflow executor
workflow_executor = WorkflowExecutor()

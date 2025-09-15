import { useCallback, useRef, useState, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  Edge,
  Node,
  ReactFlowProvider,
  ReactFlowInstance,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { nodeTypes } from './workflow-nodes';
import { COMPONENT_TYPES } from '@/lib/workflow-types';
import { DEFAULT_CONFIGURATIONS } from '@shared/schema';

interface WorkflowCanvasProps {
  onNodeSelect: (node: Node | null) => void;
  selectedNodeId: string | null;
  workflowId?: string;
  onWorkflowChange: (nodes: Node[], edges: Edge[]) => void;
}

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

export function WorkflowCanvas({ 
  onNodeSelect, 
  selectedNodeId, 
  workflowId,
  onWorkflowChange 
}: WorkflowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [isValidWorkflow, setIsValidWorkflow] = useState(false);

  const onConnect = useCallback(
    (params: Connection) => {
      const newEdge = addEdge({ ...params, id: `e${params.source}-${params.target}` }, edges);
      setEdges(newEdge);
    },
    [edges, setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      const type = event.dataTransfer.getData('application/reactflow');

      if (typeof type === 'undefined' || !type || !reactFlowInstance || !reactFlowBounds) {
        return;
      }

      const component = COMPONENT_TYPES.find(c => c.type === type);
      if (!component) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: `${type}_${Date.now()}`,
        type: 'workflowNode',
        position,
        data: {
          label: component.label,
          type: component.type,
          configuration: DEFAULT_CONFIGURATIONS[component.type as keyof typeof DEFAULT_CONFIGURATIONS],
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      onNodeSelect(node);
    },
    [onNodeSelect]
  );

  const onPaneClick = useCallback(() => {
    onNodeSelect(null);
  }, [onNodeSelect]);

  const handleConfigurationChange = useCallback(
    (nodeId: string, configuration: any) => {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  configuration,
                },
              }
            : node
        )
      );
    },
    [setNodes]
  );

  const validateWorkflow = useCallback(() => {
    const nodeTypes = nodes.map(n => n.data.type);
    const hasUserQuery = nodeTypes.includes('userQuery');
    const hasOutput = nodeTypes.includes('output');
    
    let hasPath = false;
    if (hasUserQuery && hasOutput) {
      const userQueryNode = nodes.find(n => n.data.type === 'userQuery');
      const outputNode = nodes.find(n => n.data.type === 'output');
      
      if (userQueryNode && outputNode) {
        // Simple path checking - in a real implementation, you'd do proper graph traversal
        hasPath = edges.length > 0;
      }
    }

    const isValid = hasUserQuery && hasOutput && hasPath;
    setIsValidWorkflow(isValid);
    return isValid;
  }, [nodes, edges]);

  useEffect(() => {
    validateWorkflow();
    onWorkflowChange(nodes, edges);
  }, [nodes, edges, validateWorkflow, onWorkflowChange]);

  // Update node selection visual state
  const nodesWithSelection = nodes.map((node) => ({
    ...node,
    data: {
      ...node.data,
      isSelected: node.id === selectedNodeId,
    },
  }));

  return (
    <div className="flex-1 relative bg-gray-50">
      <div className="absolute inset-0 p-4">
        {/* Canvas Header */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base lg:text-lg font-semibold text-gray-900">Workflow Canvas</h3>
            <p className="text-xs lg:text-sm text-gray-500">
              Drag components here and connect them to build your workflow
            </p>
          </div>
          
          <div className="flex items-center space-x-2 lg:space-x-4">
            {/* Validation Status */}
            <div className="hidden sm:flex items-center space-x-2">
              {isValidWorkflow ? (
                <Badge variant="default" className="bg-green-50 text-green-700 border-green-200 text-xs">
                  <i className="fas fa-check-circle text-xs mr-1"></i>
                  Valid
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-yellow-50 text-yellow-700 border-yellow-200 text-xs">
                  <i className="fas fa-exclamation-triangle text-xs mr-1"></i>
                  Incomplete
                </Badge>
              )}
            </div>

            {/* Canvas Controls */}
            <div className="flex items-center space-x-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (reactFlowInstance) {
                    reactFlowInstance.fitView();
                  }
                }}
                data-testid="canvas-fit-view"
                className="text-xs bg-white border-gray-300 text-gray-600 hover:bg-gray-50 hover:border-gray-400"
              >
                <i className="fas fa-expand-arrows-alt text-xs"></i>
              </Button>
            </div>
          </div>
        </div>
        
        {/* React Flow Canvas */}
        <div className="h-[calc(100%-60px)] bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden" style={{ 
          backgroundImage: `
            linear-gradient(rgba(0, 0, 0, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 0, 0, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px'
        }}>
          <ReactFlowProvider>
            <div ref={reactFlowWrapper} className="w-full h-full">
              <ReactFlow
                nodes={nodesWithSelection}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onInit={setReactFlowInstance}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onNodeClick={onNodeClick}
                onPaneClick={onPaneClick}
                nodeTypes={nodeTypes}
                fitView
                attributionPosition="bottom-left"
                data-testid="workflow-canvas"
              >
                <Background />
                <Controls />
                <MiniMap 
                  nodeStrokeColor={(n) => {
                    const type = n.data?.type;
                    const colors = {
                      userQuery: '#3b82f6',
                      knowledgeBase: '#10b981',
                      llmEngine: '#8b5cf6',
                      output: '#f59e0b',
                    };
                    return colors[type as keyof typeof colors] || '#6b7280';
                  }}
                  nodeColor={(n) => {
                    const type = n.data?.type;
                    const colors = {
                      userQuery: '#dbeafe',
                      knowledgeBase: '#d1fae5',
                      llmEngine: '#e9d5ff',
                      output: '#fef3c7',
                    };
                    return colors[type as keyof typeof colors] || '#f3f4f6';
                  }}
                  maskColor="rgb(240, 242, 243, 0.7)"
                  position="bottom-right"
                />
              </ReactFlow>
            </div>
          </ReactFlowProvider>

          {/* Empty State */}
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center opacity-60">
                <i className="fas fa-mouse-pointer text-4xl text-muted-foreground mb-4"></i>
                <p className="text-sm text-muted-foreground">
                  Drag components from the library to get started
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


import { useState, useCallback } from 'react';
import { API_BASE_URL } from '@/lib/api-config';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { ComponentLibrary } from '@/components/workflow/component-library';
import { WorkflowCanvas } from '@/components/workflow/workflow-canvas';
import { ConfigurationPanel } from '@/components/workflow/configuration-panel';
import { ChatModal } from '@/components/workflow/chat-modal';
import { apiRequest } from '@/lib/queryClient';

export default function WorkflowBuilder() {
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [workflowId, setWorkflowId] = useState<number>(1);
  const [currentWorkflow, setCurrentWorkflow] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch or create workflow
  const { data: workflow, isLoading } = useQuery({
    queryKey: ['/workflows', workflowId],
    queryFn: async () => {
      try {
        // Try to fetch existing workflow with integer ID
        const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}`);
        if (response.ok) {
          return await response.json();
        }
        
        // If workflow doesn't exist, create a new one
        const createResponse = await fetch(`${API_BASE_URL}/workflows/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: 'My Workflow',
            config: {
              nodes: [],
              edges: []
            }
          })
        });
        
        if (createResponse.ok) {
          const newWorkflow = await createResponse.json();
          setWorkflowId(newWorkflow.id);
          return newWorkflow;
        } else {
          throw new Error('Failed to create workflow');
        }
      } catch (error) {
        console.error('Failed to fetch/create workflow:', error);
        return null;
      }
    },
  });

  // Save workflow mutation
  const saveWorkflowMutation = useMutation({
    mutationFn: async ({ nodes, edges }: { nodes: any[]; edges: any[] }) => {
      const response = await fetch(`${API_BASE_URL}/workflows/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'My Workflow',
          config: { nodes, edges }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save workflow');
      }
      
      return await response.json();
    },
    onSuccess: (data) => {
      setWorkflowId(data.id);
      queryClient.invalidateQueries({ queryKey: ['/workflows', workflowId] });
      toast({
        title: "Workflow saved",
        description: "Your workflow has been saved successfully.",
      });
    },
    onError: (error) => {
      console.error('Save workflow error:', error);
      toast({
        title: "Save failed",
        description: "Failed to save workflow. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Validate workflow mutation
  const validateWorkflowMutation = useMutation({
    mutationFn: async ({ nodes, edges }: { nodes: any[]; edges: any[] }) => {
      const response = await fetch(`${API_BASE_URL}/workflows/validate/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nodes,
          edges
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to validate workflow');
      }
      
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.valid) {
        toast({
          title: "Workflow validated",
          description: "Your workflow is ready for execution.",
        });
      } else {
        toast({
          title: "Workflow validation failed",
          description: data.errors?.join(', ') || "Please check your workflow configuration.",
          variant: "destructive",
        });
      }
      queryClient.invalidateQueries({ queryKey: ['/workflows', workflowId] });
    },
    onError: (error) => {
      console.error('Validate workflow error:', error);
      toast({
        title: "Validation failed",
        description: "Failed to validate workflow. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleNodeSelect = useCallback((node: any) => {
    setSelectedNode(node);
  }, []);

  const handleDragStart = useCallback((nodeType: string) => {
    // This could be used to provide visual feedback during dragging
    console.log('Dragging node type:', nodeType);
  }, []);

  const handleConfigurationChange = useCallback((nodeId: string, configuration: any) => {
    // This will be handled by the canvas component internally
    // The configuration changes will be saved when the workflow is saved
  }, []);

  const handleWorkflowChange = useCallback((nodes: any[], edges: any[]) => {
    setCurrentWorkflow({ nodes, edges });
  }, []);

  const handleBuildStack = async () => {
    if (!currentWorkflow) {
      toast({
        title: "No workflow to validate",
        description: "Please create a workflow first.",
        variant: "destructive",
      });
      return;
    }

    // Save current workflow first
    try {
      await saveWorkflowMutation.mutateAsync(currentWorkflow);
      // Then validate
      await validateWorkflowMutation.mutateAsync(currentWorkflow);
    } catch (error) {
      toast({
        title: "Build failed",
        description: "Failed to build and validate workflow.",
        variant: "destructive",
      });
    }
  };

  const handleChatWithStack = () => {
    if (!workflow?.isValid) {
      toast({
        title: "Invalid workflow",
        description: "Please build and validate your workflow first.",
        variant: "destructive",
      });
      return;
    }

    setIsChatModalOpen(true);
  };

  const isWorkflowValid = workflow?.isValid || false;
  const hasNodes = currentWorkflow?.nodes?.length > 0;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-spinner fa-spin text-2xl text-muted-foreground mb-2"></i>
          <p className="text-sm text-muted-foreground">Loading workflow...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6 shadow-sm z-50">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-project-diagram text-white text-sm"></i>
            </div>
            <h1 className="text-lg lg:text-xl font-semibold text-gray-900">Stack AI</h1>
          </div>
          <div className="hidden lg:flex items-center space-x-2 text-sm text-gray-500">
            <span>Workspace</span>
            <i className="fas fa-chevron-right text-xs"></i>
            <span className="text-gray-900 font-medium">
              {workflow?.name || 'My Workflow'}
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 lg:space-x-3">
          {/* Workflow Validation Status */}
          <div className="hidden md:flex items-center space-x-2">
            {isWorkflowValid ? (
              <Badge className="bg-green-50 text-green-700 border-green-200 text-xs">
                <i className="fas fa-check-circle text-xs mr-1"></i>
                Valid
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
                <i className="fas fa-exclamation-triangle text-xs mr-1"></i>
                {hasNodes ? 'Incomplete' : 'Empty'}
              </Badge>
            )}
          </div>
          
          {/* Action Buttons */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleBuildStack}
            disabled={!hasNodes || saveWorkflowMutation.isPending || validateWorkflowMutation.isPending}
            data-testid="build-stack-button"
            className="text-xs bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
          >
            {(saveWorkflowMutation.isPending || validateWorkflowMutation.isPending) ? (
              <i className="fas fa-spinner fa-spin text-xs mr-2"></i>
            ) : (
              <i className="fas fa-play text-xs mr-2"></i>
            )}
            Build Stack
          </Button>
          
          <Button
            onClick={handleChatWithStack}
            disabled={!isWorkflowValid}
            data-testid="chat-with-stack-button"
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs disabled:bg-gray-300 disabled:text-gray-500"
          >
            <i className="fas fa-comments text-xs mr-1"></i>
            <span className="hidden sm:inline">Chat</span>
          </Button>
          
          <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700 hover:bg-gray-100">
            <i className="fas fa-cog text-sm"></i>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-56px)] overflow-hidden">
        {/* Component Library - Hidden on mobile, show in modal on mobile */}
        <div className="hidden md:block">
          <ComponentLibrary onDragStart={handleDragStart} />
        </div>
        
        <div className="flex-1 flex flex-col min-w-0">
          <WorkflowCanvas
            onNodeSelect={handleNodeSelect}
            selectedNodeId={selectedNode?.id || null}
            workflowId={workflowId}
            onWorkflowChange={handleWorkflowChange}
          />
        </div>
        
        {/* Configuration Panel - Collapsible on smaller screens */}
        <div className="hidden lg:block">
          <ConfigurationPanel
            selectedNode={selectedNode}
            onConfigurationChange={handleConfigurationChange}
            workflowId={workflowId}
          />
        </div>
      </div>

      {/* Chat Modal */}
      <ChatModal
        isOpen={isChatModalOpen}
        onClose={() => setIsChatModalOpen(false)}
        workflowId={workflowId}
        workflowName={workflow?.name || 'My Workflow'}
        isValidWorkflow={isWorkflowValid}
      />
    </div>
  );
}

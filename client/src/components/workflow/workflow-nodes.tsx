import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface NodeData {
  label: string;
  type: 'userQuery' | 'knowledgeBase' | 'llmEngine' | 'output';
  configuration?: any;
  isSelected?: boolean;
}

const getNodeStyles = (type: string) => {
  const styles = {
    userQuery: {
      headerBg: 'bg-blue-500',
      borderColor: 'border-blue-200',
      accentBg: 'bg-blue-50',
      textColor: 'text-blue-700',
      icon: 'fas fa-keyboard',
    },
    knowledgeBase: {
      headerBg: 'bg-green-500',
      borderColor: 'border-green-200',
      accentBg: 'bg-green-50',
      textColor: 'text-green-700',
      icon: 'fas fa-database',
    },
    llmEngine: {
      headerBg: 'bg-purple-500',
      borderColor: 'border-purple-200',
      accentBg: 'bg-purple-50',
      textColor: 'text-purple-700',
      icon: 'fas fa-brain',
    },
    output: {
      headerBg: 'bg-orange-500',
      borderColor: 'border-orange-200',
      accentBg: 'bg-orange-50',
      textColor: 'text-orange-700',
      icon: 'fas fa-comment-dots',
    },
  };
  return styles[type as keyof typeof styles] || styles.userQuery;
};

export const WorkflowNode = memo(({ data, selected }: NodeProps<NodeData>) => {
  const styles = getNodeStyles(data.type);
  
  return (
    <Card 
      className={`
        min-w-[200px] max-w-[250px] 
        border-2 ${styles.borderColor} 
        ${selected ? 'ring-2 ring-primary ring-offset-2' : ''}
        transition-all duration-200 hover:shadow-lg cursor-pointer
        bg-white
      `}
      data-testid={`workflow-node-${data.type}`}
    >
      {/* Header */}
      <div className={`${styles.headerBg} text-white p-3 rounded-t-lg`}>
        <div className="flex items-center space-x-2">
          <i className={`${styles.icon} text-sm`}></i>
          <span className="font-medium text-sm">{data.label}</span>
        </div>
      </div>

      {/* Content */}
      <CardContent className="p-3 space-y-2">
        {data.type === 'userQuery' && (
          <div>
            <div className="text-xs text-muted-foreground">Input Method:</div>
            <Badge className={`text-xs ${styles.accentBg} ${styles.textColor} border-0`}>
              {data.configuration?.inputMethod || 'Chat Interface'}
            </Badge>
          </div>
        )}

        {data.type === 'knowledgeBase' && (
          <>
            <div>
              <div className="text-xs text-muted-foreground">Documents:</div>
              <div className="flex items-center space-x-1 mt-1">
                <i className="fas fa-file-pdf text-red-500 text-xs"></i>
                <span className="text-xs">Ready for upload</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Vector Store:</div>
              <Badge className={`text-xs ${styles.accentBg} ${styles.textColor} border-0`}>
                {data.configuration?.vectorStore || 'ChromaDB'}
              </Badge>
            </div>
          </>
        )}

        {data.type === 'llmEngine' && (
          <>
            <div>
              <div className="text-xs text-muted-foreground">Model:</div>
              <Badge className={`text-xs ${styles.accentBg} ${styles.textColor} border-0`}>
                {data.configuration?.model || 'GPT-4'}
              </Badge>
            </div>
            {data.configuration?.useWebSearch && (
              <div>
                <div className="text-xs text-muted-foreground">Web Search:</div>
                <Badge className={`text-xs ${styles.accentBg} ${styles.textColor} border-0`}>
                  Enabled
                </Badge>
              </div>
            )}
          </>
        )}

        {data.type === 'output' && (
          <div>
            <div className="text-xs text-muted-foreground">Interface:</div>
            <Badge className={`text-xs ${styles.accentBg} ${styles.textColor} border-0`}>
              {data.configuration?.interface || 'Chat Modal'}
            </Badge>
          </div>
        )}
      </CardContent>

      {/* Connection Handles */}
      {data.type !== 'userQuery' && (
        <Handle
          type="target"
          position={Position.Left}
          className="w-3 h-3 !bg-gray-400 !border-white !border-2"
          data-testid={`handle-target-${data.type}`}
        />
      )}
      
      {data.type !== 'output' && (
        <Handle
          type="source"
          position={Position.Right}
          className="w-3 h-3 !bg-gray-400 !border-white !border-2"
          data-testid={`handle-source-${data.type}`}
        />
      )}
    </Card>
  );
});

WorkflowNode.displayName = 'WorkflowNode';

export const nodeTypes = {
  workflowNode: WorkflowNode,
};

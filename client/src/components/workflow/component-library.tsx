import { Card, CardContent } from '@/components/ui/card';
import { COMPONENT_TYPES } from '@/lib/workflow-types';

interface ComponentLibraryProps {
  onDragStart: (nodeType: string) => void;
}

export function ComponentLibrary({ onDragStart }: ComponentLibraryProps) {
  const handleDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
    onDragStart(nodeType);
  };

  return (
    <div className="w-72 lg:w-80 bg-white border-r border-gray-200 flex flex-col shadow-sm">
      <div className="p-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900 mb-2">Components</h2>
        <p className="text-xs text-gray-500 leading-relaxed">
          Drag components to the canvas to build your workflow
        </p>
      </div>
      
      <div className="flex-1 p-3 space-y-3 overflow-y-auto">
        {COMPONENT_TYPES.map((component) => (
          <div
            key={component.id}
            className={`
              component-item bg-white border border-gray-200 rounded-lg p-4
              cursor-grab hover:border-blue-300 hover:shadow-md transition-all duration-200
              active:cursor-grabbing hover:bg-blue-50/50
            `}
            draggable
            onDragStart={(e) => handleDragStart(e, component.type)}
            data-testid={`component-library-${component.type}`}
          >
            <div className="flex items-start space-x-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm ${
                component.color === 'blue' ? 'bg-blue-500' :
                component.color === 'green' ? 'bg-green-500' :
                component.color === 'purple' ? 'bg-purple-500' :
                'bg-orange-500'
              }`}>
                <i className={`${component.icon} text-white text-sm`}></i>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 mb-1">{component.label}</h3>
                <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">{component.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="p-4 border-t border-border">
        <div className="bg-muted rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-2">
            <i className="fas fa-lightbulb text-amber-500 text-sm"></i>
            <span className="text-sm font-medium text-muted-foreground">Quick Tip</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Connect components with arrows to define your workflow logic
          </p>
        </div>
      </div>
    </div>
  );
}

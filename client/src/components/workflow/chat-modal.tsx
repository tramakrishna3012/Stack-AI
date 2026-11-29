import { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from '@/lib/api-config';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  metadata?: {
    sources?: string[];
    executionLogs?: any[];
  };
}

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  workflowId: string;
  workflowName: string;
  isValidWorkflow: boolean;
}

export function ChatModal({ 
  isOpen, 
  onClose, 
  workflowId, 
  workflowName, 
  isValidWorkflow 
}: ChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      // Add welcome message when modal opens
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: "Hello! I'm ready to help you with questions based on your uploaded documents and knowledge base. What would you like to know?",
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  }, [isOpen]);

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading || !isValidWorkflow) return;

    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_input: userMessage.content,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to get response');
      }

      const result = await response.json();
      
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: result.final_output || result.llm_response || 'No response generated',
        timestamp: new Date().toISOString(),
        metadata: {
          sources: result.knowledge_context ? ['Knowledge Base'] : [],
          processingTime: 0
        },
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'An error occurred',
        variant: "destructive",
      });

      const errorMessage: ChatMessage = {
        id: `error_${Date.now()}`,
        role: 'assistant',
        content: "I'm sorry, I encountered an error while processing your request. Please try again.",
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0">
        {/* Header */}
        <DialogHeader className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-semibold">
                Chat with Your Workflow
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Ask questions and get intelligent responses from your configured workflow
              </p>
            </div>
          </div>
          
          {/* Workflow Status */}
          <div className="flex items-center space-x-2 mt-4">
            {isValidWorkflow ? (
              <Badge className="bg-green-100 text-green-700 border-green-200">
                <i className="fas fa-check-circle text-xs mr-1"></i>
                Workflow Active
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-red-100 text-red-700 border-red-200">
                <i className="fas fa-exclamation-triangle text-xs mr-1"></i>
                Invalid Workflow
              </Badge>
            )}
            <span className="text-xs text-muted-foreground">
              • {workflowName}
            </span>
          </div>
        </DialogHeader>
        
        {/* Messages */}
        <ScrollArea className="flex-1 p-6">
          <div className="space-y-4" data-testid="chat-messages">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex items-start space-x-3 max-w-[70%] ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === 'user' 
                      ? 'bg-gray-300' 
                      : 'bg-primary'
                  }`}>
                    <i className={`${
                      message.role === 'user' 
                        ? 'fas fa-user text-gray-600' 
                        : 'fas fa-robot text-primary-foreground'
                    } text-sm`}></i>
                  </div>
                  
                  {/* Message Content */}
                  <div className="flex-1">
                    <div className={`p-4 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-tr-md'
                        : 'bg-muted text-foreground rounded-tl-md'
                    }`}>
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                    
                    {/* Metadata */}
                    <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                      <span>{formatTimestamp(message.timestamp)}</span>
                      {message.metadata?.sources && message.metadata.sources.length > 0 && (
                        <div className="flex items-center space-x-1">
                          <i className="fas fa-database"></i>
                          <span>Sources: {message.metadata.sources.join(', ')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-3 max-w-[70%]">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-robot text-primary-foreground text-sm"></i>
                  </div>
                  <div className="bg-muted p-4 rounded-2xl rounded-tl-md">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
        
        {/* Input */}
        <div className="p-6 border-t border-border">
          {!isValidWorkflow && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">
                <i className="fas fa-exclamation-triangle mr-2"></i>
                Your workflow is incomplete. Please ensure you have connected User Query and Output components.
              </p>
            </div>
          )}
          
          <div className="flex space-x-3">
            <div className="flex-1 relative">
              <Textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isValidWorkflow ? "Ask a question about your documents..." : "Complete your workflow first..."}
                className="resize-none pr-12"
                rows={1}
                style={{ minHeight: '44px', maxHeight: '120px' }}
                disabled={!isValidWorkflow || isLoading}
                data-testid="chat-input"
              />
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                disabled={!isValidWorkflow}
              >
                <i className="fas fa-paperclip"></i>
              </Button>
            </div>
            <Button 
              onClick={sendMessage}
              disabled={!inputValue.trim() || isLoading || !isValidWorkflow}
              data-testid="send-message"
              className="bg-blue-600 hover:bg-blue-700 text-white disabled:bg-gray-300 disabled:text-gray-500"
            >
              <i className="fas fa-paper-plane"></i>
            </Button>
          </div>
          
          <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
            <span>Press Enter to send, Shift + Enter for new line</span>
            <span>Messages: {messages.length}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

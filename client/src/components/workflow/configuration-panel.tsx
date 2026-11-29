import { useState, useEffect } from 'react';
import { API_BASE_URL } from '@/lib/api-config';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { DEFAULT_CONFIGURATIONS } from '@shared/schema';

interface ConfigurationPanelProps {
  selectedNode: any;
  onConfigurationChange: (nodeId: string, configuration: any) => void;
  workflowId?: string;
}

export function ConfigurationPanel({ 
  selectedNode, 
  onConfigurationChange, 
  workflowId 
}: ConfigurationPanelProps) {
  const [config, setConfig] = useState<any>({});
  const [documents, setDocuments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (selectedNode && selectedNode.data) {
      const nodeType = selectedNode.data.type || selectedNode.type;
      const defaultConfig = DEFAULT_CONFIGURATIONS[nodeType as keyof typeof DEFAULT_CONFIGURATIONS];
      setConfig({ ...defaultConfig, ...selectedNode.data.configuration });
      
      if (nodeType === 'knowledgeBase' && workflowId) {
        fetchDocuments();
      }
    }
  }, [selectedNode, workflowId]);

  const fetchDocuments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/documents/`);
      if (response.ok) {
        const docs = await response.json();
        setDocuments(docs);
      }
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    }
  };

  const handleConfigChange = (key: string, value: any) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    
    if (selectedNode) {
      onConfigurationChange(selectedNode.id, newConfig);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_BASE_URL}/documents/upload`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Document uploaded",
          description: `${file.name} has been processed successfully.`,
        });
        
        // Now embed the document
        const embedResponse = await fetch(`${API_BASE_URL}/documents/${result.id}/embed`, {
          method: 'POST',
        });
        
        if (embedResponse.ok) {
          toast({
            title: "Document embedded",
            description: `${file.name} is now available for search.`,
          });
        }
        
        fetchDocuments();
      } else {
        const error = await response.json();
        throw new Error(error.detail || 'Upload failed');
      }
    } catch (error) {
      toast({
        title: "Upload failed",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const deleteDocument = async (documentId: string) => {
    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast({
          title: "Document deleted",
          description: "Document has been removed successfully.",
        });
        fetchDocuments();
      }
    } catch (error) {
      toast({
        title: "Delete failed",
        description: "Failed to delete document.",
        variant: "destructive",
      });
    }
  };

  if (!selectedNode) {
    return (
      <div className="w-72 lg:w-80 bg-white border-l border-gray-200 flex flex-col shadow-sm">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">Properties</h2>
          <p className="text-xs text-gray-500">
            Select a component to configure its settings
          </p>
        </div>
        
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center text-gray-400">
            <i className="fas fa-mouse-pointer text-2xl mb-3"></i>
            <p className="text-sm">Select a node to configure</p>
            <p className="text-xs mt-1">Click on any component in the canvas</p>
          </div>
        </div>
      </div>
    );
  }

  const nodeStyles = {
    userQuery: { color: 'blue', icon: 'fas fa-keyboard' },
    knowledgeBase: { color: 'green', icon: 'fas fa-database' },
    llmEngine: { color: 'purple', icon: 'fas fa-brain' },
    output: { color: 'orange', icon: 'fas fa-comment-dots' },
  };

  const nodeType = selectedNode?.data?.type || selectedNode?.type;
  const style = nodeStyles[nodeType as keyof typeof nodeStyles] || nodeStyles.userQuery;

  return (
    <div className="w-72 lg:w-80 bg-white border-l border-gray-200 flex flex-col shadow-sm">
      <div className="p-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900 mb-1">Properties</h2>
        <p className="text-xs text-gray-500">
          Configure the selected component settings
        </p>
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-4">
          {/* Component Header */}
          <div className={`flex items-center space-x-3 p-3 rounded-lg border ${
            style.color === 'blue' ? 'bg-blue-50 border-blue-200' :
            style.color === 'green' ? 'bg-green-50 border-green-200' :
            style.color === 'purple' ? 'bg-purple-50 border-purple-200' :
            'bg-orange-50 border-orange-200'
          }`}>
            <div className={`w-8 h-8 rounded-md flex items-center justify-center ${
              style.color === 'blue' ? 'bg-blue-500' :
              style.color === 'green' ? 'bg-green-500' :
              style.color === 'purple' ? 'bg-purple-500' :
              'bg-orange-500'
            }`}>
              <i className={`${style.icon} text-white text-sm`}></i>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">{selectedNode.data.label}</h3>
              <p className="text-xs text-gray-500">Component Configuration</p>
            </div>
          </div>

          {/* User Query Configuration */}
          {nodeType === 'userQuery' && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Entry point for queries</Label>
                <p className="text-xs text-muted-foreground mb-2">Configure how users will input their queries</p>
              </div>
              
              <div>
                <Label htmlFor="userQuery" className="text-sm font-medium">User Query</Label>
                <Textarea
                  id="userQuery"
                  value={config.userQuery || ''}
                  onChange={(e) => handleConfigChange('userQuery', e.target.value)}
                  placeholder="Write your query here"
                  rows={3}
                  data-testid="config-user-query"
                />
                <p className="text-xs text-muted-foreground mt-1">Enter the query that will be processed by the workflow</p>
              </div>

              <div>
                <Label htmlFor="inputMethod" className="text-sm font-medium">Input Method</Label>
                <Select 
                  value={config.inputMethod || 'chat'} 
                  onValueChange={(value) => handleConfigChange('inputMethod', value)}
                >
                  <SelectTrigger data-testid="config-input-method">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="chat">Chat Interface</SelectItem>
                    <SelectItem value="form">Form Input</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* KnowledgeBase Configuration */}
          {nodeType === 'knowledgeBase' && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Knowledge Base</Label>
                <p className="text-xs text-muted-foreground mb-2">Let LLM search info in your file</p>
              </div>

              <div>
                <Label className="text-sm font-medium">File for Knowledge Base</Label>
                <div 
                  className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() => document.getElementById('file-upload')?.click()}
                  data-testid="config-document-upload"
                >
                  <input
                    id="file-upload"
                    type="file"
                    className="hidden"
                    accept=".pdf,.txt,.doc,.docx"
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                  {uploading ? (
                    <>
                      <i className="fas fa-spinner fa-spin text-2xl text-gray-400 mb-2"></i>
                      <p className="text-sm text-gray-900 font-medium">Uploading...</p>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" className="w-full bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400">
                        <i className="fas fa-upload mr-2"></i>
                        Upload File
                      </Button>
                    </>
                  )}
                </div>

                {/* Uploaded Files */}
                {documents.length > 0 && (
                  <div className="space-y-2 mt-3">
                    {documents.map((doc) => (
                      <div 
                        key={doc.id}
                        className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200"
                      >
                        <div className="flex items-center space-x-2">
                          <i className="fas fa-file-pdf text-red-500"></i>
                          <div>
                            <p className="text-sm font-medium">{doc.fileName}</p>
                            <p className="text-xs text-muted-foreground">
                              {(doc.fileSize / 1024 / 1024).toFixed(2)} MB • 
                              {doc.processedAt ? ' Processed' : ' Processing...'}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteDocument(doc.id)}
                          className="text-gray-400 hover:text-red-600 hover:bg-red-50"
                          data-testid={`delete-document-${doc.id}`}
                        >
                          <i className="fas fa-times"></i>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              {/* Embedding Configuration */}
              <div>
                <Label className="text-sm font-medium">Embedding Model</Label>
                <Select 
                  value={config.embeddingModel || 'text-embedding-3-large'} 
                  onValueChange={(value) => handleConfigChange('embeddingModel', value)}
                >
                  <SelectTrigger data-testid="config-embedding-model">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text-embedding-3-large">text-embedding-3-large</SelectItem>
                    <SelectItem value="text-embedding-ada-002">text-embedding-ada-002</SelectItem>
                    <SelectItem value="text-embedding-3-small">text-embedding-3-small</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="apiKey" className="text-sm font-medium">API Key</Label>
                <Input
                  id="apiKey"
                  type="password"
                  value={config.apiKey || ''}
                  onChange={(e) => handleConfigChange('apiKey', e.target.value)}
                  placeholder="••••••••••••••••••••••••••••••••••••••••••••••••••••"
                  data-testid="config-api-key"
                />
                <p className="text-xs text-muted-foreground mt-1">Your OpenAI API key for embeddings</p>
              </div>

              <div>
                <Label className="text-sm font-medium">Vector Store</Label>
                <Select 
                  value={config.vectorStore} 
                  onValueChange={(value) => handleConfigChange('vectorStore', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ChromaDB">ChromaDB</SelectItem>
                    <SelectItem value="Pinecone">Pinecone</SelectItem>
                    <SelectItem value="Weaviate">Weaviate</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="chunkSize" className="text-sm font-medium">Chunk Size</Label>
                <Input
                  id="chunkSize"
                  type="number"
                  value={config.chunkSize}
                  onChange={(e) => handleConfigChange('chunkSize', parseInt(e.target.value))}
                  data-testid="config-chunk-size"
                />
                <p className="text-xs text-muted-foreground mt-1">Characters per chunk for text processing</p>
              </div>

              <div>
                <Label htmlFor="topK" className="text-sm font-medium">Top K Results</Label>
                <Input
                  id="topK"
                  type="number"
                  value={config.topK}
                  onChange={(e) => handleConfigChange('topK', parseInt(e.target.value))}
                  data-testid="config-top-k"
                />
                <p className="text-xs text-muted-foreground mt-1">Number of relevant chunks to retrieve</p>
              </div>
            </div>
          )}

          {/* LLM Engine Configuration */}
          {nodeType === 'llmEngine' && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">LLM (OpenAI)</Label>
                <p className="text-xs text-muted-foreground mb-2">Run a query with OpenAI LLM</p>
              </div>

              <div>
                <Label className="text-sm font-medium">Model</Label>
                <Select 
                  value={config.model || 'gpt-4o-mini'} 
                  onValueChange={(value) => handleConfigChange('model', value)}
                >
                  <SelectTrigger data-testid="config-llm-model">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-4o-mini">GPT 4o-Mini</SelectItem>
                    <SelectItem value="gpt-4">GPT-4</SelectItem>
                    <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                    <SelectItem value="gemini">Gemini</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="llmApiKey" className="text-sm font-medium">API Key</Label>
                <Input
                  id="llmApiKey"
                  type="password"
                  value={config.llmApiKey || ''}
                  onChange={(e) => handleConfigChange('llmApiKey', e.target.value)}
                  placeholder="••••••••••••••••••••••••••••••••••••••••••••••••••••"
                  data-testid="config-llm-api-key"
                />
                <p className="text-xs text-muted-foreground mt-1">Your OpenAI API key</p>
              </div>

              <div>
                <Label htmlFor="prompt" className="text-sm font-medium">Prompt</Label>
                <Textarea
                  id="prompt"
                  value={config.prompt || 'You are a helpful PDF assistant. Use only search if the PDF looks context related to your query. Use your own search if the PDF is not related.'}
                  onChange={(e) => handleConfigChange('prompt', e.target.value)}
                  placeholder="Enter your custom prompt..."
                  rows={4}
                  data-testid="config-prompt"
                />
                <div className="flex items-center space-x-1 mt-1">
                  <i className="fas fa-info-circle text-xs text-blue-500"></i>
                  <span className="text-xs text-blue-600">User Query (query)</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="webSearch" className="text-sm font-medium">Enable Web Search</Label>
                <Switch
                  id="webSearch"
                  checked={config.useWebSearch}
                  onCheckedChange={(checked) => handleConfigChange('useWebSearch', checked)}
                  data-testid="config-web-search"
                />
              </div>

              <div>
                <Label htmlFor="temperature" className="text-sm font-medium">Temperature</Label>
                <div className="flex items-center space-x-2">
                  <Input
                    id="temperature"
                    type="number"
                    min="0"
                    max="2"
                    step="0.1"
                    value={config.temperature || 0.7}
                    onChange={(e) => handleConfigChange('temperature', parseFloat(e.target.value))}
                    data-testid="config-temperature"
                    className="flex-1"
                  />
                  <Badge variant="secondary" className="text-xs">0.7</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Controls randomness (0.0 - 2.0)</p>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="webSearchTool" className="text-sm font-medium">Web Search Tool</Label>
                  <p className="text-xs text-muted-foreground">Enable web search capabilities</p>
                </div>
                <Switch
                  id="webSearchTool"
                  checked={config.useWebSearch || false}
                  onCheckedChange={(checked) => handleConfigChange('useWebSearch', checked)}
                  data-testid="config-web-search-tool"
                />
              </div>

              {config.useWebSearch && (
                <div>
                  <Label htmlFor="serpApiKey" className="text-sm font-medium">SERP API</Label>
                  <Input
                    id="serpApiKey"
                    type="password"
                    value={config.serpApiKey || ''}
                    onChange={(e) => handleConfigChange('serpApiKey', e.target.value)}
                    placeholder="••••••••••••••••••••••••••••••••••••••••••••••••••••"
                    data-testid="config-serp-api-key"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Your SERP API key for web search</p>
                </div>
              )}

            </div>
          )}

          {/* Output Configuration */}
          {nodeType === 'output' && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Output</Label>
                <p className="text-xs text-muted-foreground mb-2">Output of the result nodes as text</p>
              </div>

              <div>
                <Label className="text-sm font-medium">Output Text</Label>
                <Textarea
                  value={config.outputText || 'Output will be generated based on query'}
                  onChange={(e) => handleConfigChange('outputText', e.target.value)}
                  placeholder="Configure output format..."
                  rows={3}
                  data-testid="config-output-text"
                  className="bg-muted"
                  readOnly
                />
                <p className="text-xs text-muted-foreground mt-1">This will display the processed result from the workflow</p>
              </div>

              <div>
                <Label className="text-sm font-medium">Interface</Label>
                <Select 
                  value={config.interface || 'chat'} 
                  onValueChange={(value) => handleConfigChange('interface', value)}
                >
                  <SelectTrigger data-testid="config-output-interface">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="chat">Chat Modal</SelectItem>
                    <SelectItem value="text">Text Display</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium">Format</Label>
                <Select 
                  value={config.format || 'markdown'} 
                  onValueChange={(value) => handleConfigChange('format', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="markdown">Markdown</SelectItem>
                    <SelectItem value="plain">Plain Text</SelectItem>
                    <SelectItem value="html">HTML</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Save Configuration Button */}
      <div className="p-4 border-t border-gray-100">
        <Button 
          className="w-full bg-blue-600 hover:bg-blue-700 text-white" 
          onClick={() => {
            toast({
              title: "Configuration saved",
              description: "Component settings have been updated.",
            });
          }}
          data-testid="save-configuration"
        >
          <i className="fas fa-save mr-2 text-xs"></i>
          Save Configuration
        </Button>
      </div>
    </div>
  );
}

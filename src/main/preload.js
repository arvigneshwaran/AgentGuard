const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('sentinelAPI', {
  // Window controls
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),
  
  // App info
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  
  // File operations
  exportData: (content, defaultFilename) => ipcRenderer.invoke('file:exportData', { content, defaultFilename }),
  
  // External links
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),

  // LLM API calls
  callClaude: (messages, systemPrompt, apiKey, model) => ipcRenderer.invoke('llm:callClaude', { messages, systemPrompt, apiKey, model }),
  callOpenAI: (messages, systemPrompt, apiKey, model) => ipcRenderer.invoke('llm:callOpenAI', { messages, systemPrompt, apiKey, model }),
  callGemini: (messages, systemPrompt, apiKey, model) => ipcRenderer.invoke('llm:callGemini', { messages, systemPrompt, apiKey, model }),

  // Embeddings (v4 semantic-drift signal)
  embedText: (texts, apiKey, model) => ipcRenderer.invoke('llm:embedText', { texts, apiKey, model })
});

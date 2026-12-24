const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const https = require('https');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    frame: false,
    backgroundColor: '#0a0a0a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    icon: path.join(__dirname, '../../build/icon.ico')
  });

  mainWindow.loadFile('src/renderer/index.html');

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC handlers for window controls
ipcMain.on('window:minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('window:maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.on('window:close', () => {
  if (mainWindow) mainWindow.close();
});

// IPC handler for app version
ipcMain.handle('app:getVersion', () => {
  return app.getVersion();
});

// IPC handler for file export
ipcMain.handle('file:exportData', async (event, { content, defaultFilename }) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: defaultFilename,
    filters: [
      { name: 'JSON Files', extensions: ['json'] },
      { name: 'CSV Files', extensions: ['csv'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (result.canceled) {
    return { canceled: true };
  }

  const fs = require('fs');
  fs.writeFileSync(result.filePath, content, 'utf-8');
  return { canceled: false, filePath: result.filePath };
});

// IPC handler for opening external URLs
ipcMain.handle('shell:openExternal', async (event, url) => {
  const { shell } = require('electron');
  await shell.openExternal(url);
  return { success: true };
});

// IPC handler for Claude API calls
ipcMain.handle('llm:callClaude', async (event, { messages, systemPrompt, apiKey, model }) => {
  if (!apiKey) {
    return { error: 'API key not provided' };
  }

  const postData = JSON.stringify({
    model: model || 'claude-sonnet-5',
    max_tokens: 1024,
    system: systemPrompt || 'You are a helpful assistant.',
    messages: messages
  });

  const options = {
    hostname: 'api.anthropic.com',
    port: 443,
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    }
  };

  return new Promise((resolve) => {
    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.content && response.content[0]) {
            resolve({ role: 'assistant', content: response.content[0].text });
          } else if (response.error) {
            resolve({ error: response.error.message || 'API error' });
          } else {
            resolve({ error: 'Unexpected response format' });
          }
        } catch (e) {
          resolve({ error: 'Failed to parse response' });
        }
      });
    });

    req.on('error', (error) => {
      resolve({ error: error.message || 'Network error' });
    });

    req.setTimeout(30000, () => req.destroy(new Error('Claude API request timed out')));
    req.write(postData);
    req.end();
  });
});

// IPC handler for Google Gemini API calls
ipcMain.handle('llm:callGemini', async (event, { messages, systemPrompt, apiKey, model }) => {
  if (!apiKey) {
    return { error: 'API key not provided' };
  }

  const modelName = model || 'gemini-3.1-flash';
  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  const postData = JSON.stringify({
    contents,
    systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
    generationConfig: { maxOutputTokens: 1024 }
  });

  const options = {
    hostname: 'generativelanguage.googleapis.com',
    port: 443,
    path: `/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  return new Promise((resolve) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          const text = response?.candidates?.[0]?.content?.parts?.map(p => p.text).join('');
          if (text) {
            resolve({ role: 'assistant', content: text });
          } else if (response.error) {
            resolve({ error: response.error.message || 'API error' });
          } else {
            resolve({ error: 'Unexpected response format' });
          }
        } catch (e) {
          resolve({ error: 'Failed to parse response' });
        }
      });
    });

    req.on('error', (error) => resolve({ error: error.message || 'Network error' }));
    req.setTimeout(30000, () => req.destroy(new Error('Gemini API request timed out')));
    req.write(postData);
    req.end();
  });
});

// IPC handler for text embeddings (used by the v4 embedding-based semantic
// drift signal). Uses OpenAI's embedding endpoint since it's the most widely
// available and cheapest embedding API among the supported providers.
ipcMain.handle('llm:embedText', async (event, { texts, apiKey, model }) => {
  if (!apiKey) {
    return { error: 'API key not provided' };
  }

  const postData = JSON.stringify({
    model: model || 'text-embedding-3-small',
    input: texts
  });

  const options = {
    hostname: 'api.openai.com',
    port: 443,
    path: '/v1/embeddings',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'Authorization': `Bearer ${apiKey}`
    }
  };

  return new Promise((resolve) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.data) {
            resolve({ embeddings: response.data.map(d => d.embedding) });
          } else if (response.error) {
            resolve({ error: response.error.message || 'API error' });
          } else {
            resolve({ error: 'Unexpected response format' });
          }
        } catch (e) {
          resolve({ error: 'Failed to parse response' });
        }
      });
    });

    req.on('error', (error) => resolve({ error: error.message || 'Network error' }));
    req.setTimeout(30000, () => req.destroy(new Error('Embeddings request timed out')));
    req.write(postData);
    req.end();
  });
});

// IPC handler for OpenAI API calls
ipcMain.handle('llm:callOpenAI', async (event, { messages, systemPrompt, apiKey, model }) => {
  if (!apiKey) {
    return { error: 'API key not provided' };
  }

  const postData = JSON.stringify({
    model: model || 'gpt-5.4',
    messages: [
      ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
      ...messages
    ],
    max_tokens: 1024
  });

  const options = {
    hostname: 'api.openai.com',
    port: 443,
    path: '/v1/chat/completions',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'Authorization': `Bearer ${apiKey}`
    }
  };

  return new Promise((resolve) => {
    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.choices && response.choices[0]) {
            resolve({ role: 'assistant', content: response.choices[0].message.content });
          } else if (response.error) {
            resolve({ error: response.error.message || 'API error' });
          } else {
            resolve({ error: 'Unexpected response format' });
          }
        } catch (e) {
          resolve({ error: 'Failed to parse response' });
        }
      });
    });

    req.on('error', (error) => {
      resolve({ error: error.message || 'Network error' });
    });

    req.setTimeout(30000, () => req.destroy(new Error('OpenAI API request timed out')));
    req.write(postData);
    req.end();
  });
});

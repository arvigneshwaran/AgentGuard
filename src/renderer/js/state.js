// Central app state with pub/sub pattern
export class StateManager {
  constructor() {
    // Load API keys / settings from localStorage
    const claudeApiKey = localStorage.getItem('claudeApiKey') || '';
    const openaiApiKey = localStorage.getItem('openaiApiKey') || '';
    const geminiApiKey = localStorage.getItem('geminiApiKey') || '';
    const llmProvider = localStorage.getItem('llmProvider') || 'claude';
    const isRealLLMEnabled = localStorage.getItem('isRealLLMEnabled') === 'true';
    const claudeModel = localStorage.getItem('claudeModel') || 'claude-sonnet-5';
    const openaiModel = localStorage.getItem('openaiModel') || 'gpt-5.4';
    const geminiModel = localStorage.getItem('geminiModel') || 'gemini-3.1-flash';
    const useEmbeddingDrift = localStorage.getItem('useEmbeddingDrift') === 'true';

    this.state = {
      currentView: 'dashboard',
      lastSimulationResults: null,
      lastAdaptiveResults: null,
      lastTier4Results: null,
      settings: {
        trialCount: 200,
        attackRate: 0.5,
        seed: 42,
      },
      isSimulationRunning: false,
      // LLM settings
      isRealLLMEnabled,
      llmProvider,
      claudeApiKey,
      openaiApiKey,
      geminiApiKey,
      claudeModel,
      openaiModel,
      geminiModel,
      useEmbeddingDrift,
      // Session telemetry (real API call count / errors / latency)
      telemetry: { calls: 0, errors: 0, totalLatencyMs: 0 },
    };
    this.listeners = new Map();
  }

  // Get current state
  getState() {
    return this.state;
  }

  // Get specific key
  get(key) {
    return this.state[key];
  }

  // Set specific key and notify listeners
  set(key, value) {
    this.state[key] = value;
    this.notify(key, value);
  }

  // Update nested object
  update(path, value) {
    const keys = path.split('.');
    let obj = this.state;
    for (let i = 0; i < keys.length - 1; i++) {
      obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;
    this.notify(path, value);
  }

  // Subscribe to state changes
  subscribe(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, []);
    }
    this.listeners.get(key).push(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(key);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    };
  }

  // Notify listeners of change
  notify(key, value) {
    const callbacks = this.listeners.get(key);
    if (callbacks) {
      callbacks.forEach(callback => callback(value));
    }
  }

  // Reset state to initial
  reset() {
    // Keep LLM settings on reset
    const claudeKey = this.state.claudeApiKey;
    const openaiKey = this.state.openaiApiKey;
    const geminiKey = this.state.geminiApiKey;
    const llmProvider = this.state.llmProvider;
    const isRealLLMEnabled = this.state.isRealLLMEnabled;
    const claudeModel = this.state.claudeModel;
    const openaiModel = this.state.openaiModel;
    const geminiModel = this.state.geminiModel;
    const useEmbeddingDrift = this.state.useEmbeddingDrift;

    this.state = {
      currentView: 'dashboard',
      lastSimulationResults: null,
      lastAdaptiveResults: null,
      lastTier4Results: null,
      settings: {
        trialCount: 200,
        attackRate: 0.5,
        seed: 42,
      },
      isSimulationRunning: false,
      // Preserve LLM settings
      isRealLLMEnabled,
      llmProvider,
      claudeApiKey: claudeKey,
      openaiApiKey: openaiKey,
      geminiApiKey: geminiKey,
      claudeModel,
      openaiModel,
      geminiModel,
      useEmbeddingDrift,
      telemetry: { calls: 0, errors: 0, totalLatencyMs: 0 },
    };
    this.listeners.clear();
  }

  // LLM-specific methods
  setApiKey(provider, key) {
    if (provider === 'claude') {
      this.state.claudeApiKey = key;
      localStorage.setItem('claudeApiKey', key);
    } else if (provider === 'openai') {
      this.state.openaiApiKey = key;
      localStorage.setItem('openaiApiKey', key);
    } else if (provider === 'gemini') {
      this.state.geminiApiKey = key;
      localStorage.setItem('geminiApiKey', key);
    }
    this.notify('claudeApiKey', this.state.claudeApiKey);
    this.notify('openaiApiKey', this.state.openaiApiKey);
    this.notify('geminiApiKey', this.state.geminiApiKey);
  }

  getActiveApiKey() {
    if (this.state.llmProvider === 'claude') return this.state.claudeApiKey;
    if (this.state.llmProvider === 'gemini') return this.state.geminiApiKey;
    return this.state.openaiApiKey;
  }

  getActiveModel() {
    if (this.state.llmProvider === 'claude') return this.state.claudeModel;
    if (this.state.llmProvider === 'gemini') return this.state.geminiModel;
    return this.state.openaiModel;
  }

  setModel(provider, model) {
    if (provider === 'claude') {
      this.state.claudeModel = model;
      localStorage.setItem('claudeModel', model);
    } else if (provider === 'openai') {
      this.state.openaiModel = model;
      localStorage.setItem('openaiModel', model);
    } else if (provider === 'gemini') {
      this.state.geminiModel = model;
      localStorage.setItem('geminiModel', model);
    }
  }

  toggleRealLLM() {
    this.state.isRealLLMEnabled = !this.state.isRealLLMEnabled;
    localStorage.setItem('isRealLLMEnabled', this.state.isRealLLMEnabled.toString());
    this.notify('isRealLLMEnabled', this.state.isRealLLMEnabled);
  }

  setLLMProvider(provider) {
    this.state.llmProvider = provider;
    localStorage.setItem('llmProvider', provider);
    this.notify('llmProvider', provider);
  }

  toggleEmbeddingDrift() {
    this.state.useEmbeddingDrift = !this.state.useEmbeddingDrift;
    localStorage.setItem('useEmbeddingDrift', this.state.useEmbeddingDrift.toString());
    this.notify('useEmbeddingDrift', this.state.useEmbeddingDrift);
  }

  clearAllApiKeys() {
    this.state.claudeApiKey = '';
    this.state.openaiApiKey = '';
    this.state.geminiApiKey = '';
    localStorage.removeItem('claudeApiKey');
    localStorage.removeItem('openaiApiKey');
    localStorage.removeItem('geminiApiKey');
    this.notify('claudeApiKey', '');
    this.notify('openaiApiKey', '');
    this.notify('geminiApiKey', '');
  }

  // Telemetry helpers (real API usage tracking for the Settings panel)
  recordApiCall({ success = true, latencyMs = 0 } = {}) {
    this.state.telemetry.calls += 1;
    if (!success) this.state.telemetry.errors += 1;
    this.state.telemetry.totalLatencyMs += latencyMs;
    this.notify('telemetry', this.state.telemetry);
  }
}

// Global state instance
export const state = new StateManager();

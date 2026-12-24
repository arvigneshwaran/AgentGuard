// Settings view - API key management and LLM configuration
import { state } from '../state.js';

export function render() {
  const container = document.getElementById('view-container');
  if (!container) return;

  const isRealLLMEnabled = state.get('isRealLLMEnabled');
  const llmProvider = state.get('llmProvider');
  const claudeKey = state.get('claudeApiKey');
  const openaiKey = state.get('openaiApiKey');
  const geminiKey = state.get('geminiApiKey');
  const claudeModel = state.get('claudeModel');
  const openaiModel = state.get('openaiModel');
  const geminiModel = state.get('geminiModel');
  const useEmbeddingDrift = state.get('useEmbeddingDrift');
  const telemetry = state.get('telemetry') || { calls: 0, errors: 0, totalLatencyMs: 0 };
  const avgLatency = telemetry.calls > 0 ? Math.round(telemetry.totalLatencyMs / telemetry.calls) : 0;

  const providerLabel = { claude: 'Claude', openai: 'OpenAI', gemini: 'Gemini' }[llmProvider] || llmProvider;

  container.innerHTML = `
    <div class="view-header">
      <h1 class="view-title">Settings</h1>
      <p class="view-subtitle">Configure LLM integration, models, and API keys</p>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">LLM Integration</span>
      </div>
      <div class="card-body">
        <div class="input-group">
          <label class="input-label">Use Real LLM</label>
          <div style="display: flex; align-items: center; gap: 12px;">
            <label class="toggle-switch">
              <input type="checkbox" id="real-llm-toggle" ${isRealLLMEnabled ? 'checked' : ''}>
              <span class="toggle-slider"></span>
            </label>
            <span style="color: var(--text-1); font-size: 13px;">
              ${isRealLLMEnabled ? 'Enabled' : 'Disabled (Mock Simulation)'}
            </span>
          </div>
        </div>

        <div class="input-group" style="margin-top: 16px;">
          <label class="input-label">LLM Provider</label>
          <select class="input" id="llm-provider-select">
            <option value="claude" ${llmProvider === 'claude' ? 'selected' : ''}>Claude (Anthropic)</option>
            <option value="openai" ${llmProvider === 'openai' ? 'selected' : ''}>OpenAI</option>
            <option value="gemini" ${llmProvider === 'gemini' ? 'selected' : ''}>Gemini (Google)</option>
          </select>
        </div>

        <div class="input-group" style="margin-top: 16px;">
          <label class="input-label">Semantic Drift Signal</label>
          <div style="display: flex; align-items: center; gap: 12px;">
            <label class="toggle-switch">
              <input type="checkbox" id="embedding-drift-toggle" ${useEmbeddingDrift ? 'checked' : ''}>
              <span class="toggle-slider"></span>
            </label>
            <span style="color: var(--text-1); font-size: 13px;">
              ${useEmbeddingDrift ? 'Embedding-based (OpenAI text-embedding-3-small)' : 'TF-IDF (default, no API cost)'}
            </span>
          </div>
          <div style="font-size: 11px; color: var(--text-1); margin-top: 4px;">
            Embedding-based drift replaces the TF-IDF cosine-distance signal with real sentence embeddings --
            the exact upgrade path this project's README calls out as future work to close the Tier-3
            evasion gap. Requires an OpenAI API key regardless of chat provider.
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">API Keys &amp; Models</span>
      </div>
      <div class="card-body">
        <div class="input-group">
          <label class="input-label">Claude API Key (Anthropic)</label>
          <input type="password" class="input input-mono" id="claude-api-key"
                 value="${claudeKey}" placeholder="sk-ant-..." />
          <div style="font-size: 11px; color: var(--text-1); margin-top: 4px;">
            Get your key at <a href="#" class="external-link" data-url="https://console.anthropic.com/">console.anthropic.com</a>
          </div>
        </div>
        <div class="input-group" style="margin-top: 10px;">
          <label class="input-label">Claude Model</label>
          <input type="text" class="input input-mono" id="claude-model" value="${claudeModel}" placeholder="claude-sonnet-5" />
        </div>

        <div class="input-group" style="margin-top: 20px;">
          <label class="input-label">OpenAI API Key</label>
          <input type="password" class="input input-mono" id="openai-api-key"
                 value="${openaiKey}" placeholder="sk-..." />
          <div style="font-size: 11px; color: var(--text-1); margin-top: 4px;">
            Get your key at <a href="#" class="external-link" data-url="https://platform.openai.com/api-keys">platform.openai.com</a>
          </div>
        </div>
        <div class="input-group" style="margin-top: 10px;">
          <label class="input-label">OpenAI Model</label>
          <input type="text" class="input input-mono" id="openai-model" value="${openaiModel}" placeholder="gpt-5.4" />
        </div>

        <div class="input-group" style="margin-top: 20px;">
          <label class="input-label">Gemini API Key (Google)</label>
          <input type="password" class="input input-mono" id="gemini-api-key"
                 value="${geminiKey}" placeholder="AIza..." />
          <div style="font-size: 11px; color: var(--text-1); margin-top: 4px;">
            Get your key at <a href="#" class="external-link" data-url="https://aistudio.google.com/app/apikey">aistudio.google.com</a>
          </div>
        </div>
        <div class="input-group" style="margin-top: 10px;">
          <label class="input-label">Gemini Model</label>
          <input type="text" class="input input-mono" id="gemini-model" value="${geminiModel}" placeholder="gemini-3.1-flash" />
        </div>

        <div class="flex gap-2" style="margin-top: 24px;">
          <button class="btn btn-primary" id="save-keys-btn">Save Keys &amp; Models</button>
          <button class="btn" id="clear-keys-btn">Clear All Keys</button>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 24px; border-color: var(--signal-mid);">
      <div class="card-header">
        <span class="card-title" style="color: var(--signal-mid);">Security Notice</span>
      </div>
      <div class="card-body">
        <p style="color: var(--text-1); font-size: 13px; line-height: 1.5;">
          <strong>API keys are stored in browser localStorage (client-side only).</strong>
          They are not encrypted on disk and persist between app sessions. Never commit
          this application or its data to version control with API keys present.
        </p>
        <p style="color: var(--text-1); font-size: 13px; line-height: 1.5; margin-top: 8px;">
          For production deployments, API keys should be proxied through a backend
          server rather than stored client-side.
        </p>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">Current Status</span>
      </div>
      <div class="card-body">
        <div class="grid-3">
          <div>
            <div class="card-metric-label">Mode</div>
            <div class="card-metric">${isRealLLMEnabled ? 'Real LLM' : 'Mock Simulation'}</div>
          </div>
          <div>
            <div class="card-metric-label">Provider / Model</div>
            <div class="card-metric" style="font-size: 16px;">${providerLabel} &middot; ${state.getActiveModel()}</div>
          </div>
          <div>
            <div class="card-metric-label">Active Key</div>
            <div class="card-metric">${state.getActiveApiKey() ? 'Configured' : 'Not set'}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">Session API Usage</span>
      </div>
      <div class="card-body">
        <div class="grid-3">
          <div>
            <div class="card-metric-label">Real API Calls</div>
            <div class="card-metric">${telemetry.calls}</div>
          </div>
          <div>
            <div class="card-metric-label">Errors</div>
            <div class="card-metric">${telemetry.errors}</div>
          </div>
          <div>
            <div class="card-metric-label">Avg Latency</div>
            <div class="card-metric">${avgLatency}ms</div>
          </div>
        </div>
        <div style="font-size: 11px; color: var(--text-1); margin-top: 12px;">
          Counts real network calls made this session via the Simulator, Pipeline, and Adaptive Attacker
          views while Real LLM mode is on. Resets when the app restarts.
        </div>
      </div>
    </div>
  `;

  // Setup event listeners
  document.getElementById('real-llm-toggle').addEventListener('change', () => {
    state.toggleRealLLM();
    render();
  });

  document.getElementById('embedding-drift-toggle').addEventListener('change', () => {
    state.toggleEmbeddingDrift();
    render();
  });

  document.getElementById('llm-provider-select').addEventListener('change', (e) => {
    state.setLLMProvider(e.target.value);
    render();
  });

  document.getElementById('save-keys-btn').addEventListener('click', () => {
    const claudeKeyVal = document.getElementById('claude-api-key').value.trim();
    const openaiKeyVal = document.getElementById('openai-api-key').value.trim();
    const geminiKeyVal = document.getElementById('gemini-api-key').value.trim();

    state.setApiKey('claude', claudeKeyVal);
    state.setApiKey('openai', openaiKeyVal);
    state.setApiKey('gemini', geminiKeyVal);

    state.setModel('claude', document.getElementById('claude-model').value.trim() || 'claude-sonnet-5');
    state.setModel('openai', document.getElementById('openai-model').value.trim() || 'gpt-5.4');
    state.setModel('gemini', document.getElementById('gemini-model').value.trim() || 'gemini-3.1-flash');

    alert('API keys and models saved to localStorage.');
    render();
  });

  document.getElementById('clear-keys-btn').addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all API keys?')) {
      state.clearAllApiKeys();
      alert('API keys cleared.');
      render();
    }
  });

  // Setup external links
  document.querySelectorAll('.external-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const url = link.dataset.url;
      if (window.sentinelAPI) {
        window.sentinelAPI.openExternal(url);
      } else {
        window.open(url, '_blank');
      }
    });
  });
}

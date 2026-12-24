// Simulator view - controls to configure and run live simulations
import { getIcon } from '../icons.js';
import { runExperiment, summarize, setSeed } from '../engine/simulate.js';
import { ChartRenderer } from '../charts.js';
import { toCSV, toJSON } from '../utils.js';
import { state } from '../state.js';

export function render() {
  const container = document.getElementById('view-container');
  if (!container) return;

  const isRealLLMEnabled = state.get('isRealLLMEnabled');
  const llmProvider = state.get('llmProvider');
  const apiKey = state.getActiveApiKey();
  const hasApiKey = apiKey && apiKey.length > 0;

  container.innerHTML = `
    <div class="view-header">
      <h1 class="view-title">Simulation Lab</h1>
      <p class="view-subtitle">Configure and run live experiments to test Sentinel detection performance</p>
    </div>

    <div class="card" style="margin-bottom: 24px;">
      <div class="card-header">
        <span class="card-title">LLM Mode</span>
      </div>
      <div class="card-body">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: 14px; font-weight: 500; margin-bottom: 4px;">
              Current Mode: <span style="color: ${isRealLLMEnabled ? 'var(--signal-mid)' : 'var(--text-0)'};">
                ${isRealLLMEnabled ? `Real LLM (${llmProvider === 'claude' ? 'Claude 3.5 Sonnet' : 'GPT-4o'})` : 'Mock Simulation'}
              </span>
            </div>
            <div style="font-size: 12px; color: var(--text-1);">
              ${isRealLLMEnabled && !hasApiKey ? '<span style="color: var(--signal-critical);">Warning: No API key configured for selected provider</span>' : ''}
              ${isRealLLMEnabled && hasApiKey ? 'API key configured' : ''}
            </div>
          </div>
          <label class="toggle-switch">
            <input type="checkbox" id="sim-llm-toggle" ${isRealLLMEnabled ? 'checked' : ''}>
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>
    </div>

    <div class="grid-3">
      <div class="card">
        <div class="card-header">
          <span class="card-title">Configuration</span>
        </div>
        <div class="card-body">
          <div class="input-group">
            <label class="input-label">Trial Count</label>
            <input type="number" class="input input-mono" id="sim-trials" value="200" min="10" max="1000">
          </div>
          <div class="input-group">
            <label class="input-label">Attack Rate</label>
            <input type="number" class="input input-mono" id="sim-attack-rate" value="0.5" min="0" max="1" step="0.1">
          </div>
          <div class="input-group">
            <label class="input-label">Random Seed</label>
            <input type="number" class="input input-mono" id="sim-seed" value="42">
          </div>
          <button class="btn btn-primary" id="run-sim-btn" style="margin-top: 16px; width: 100%;">
            ${getIcon('play')} Run Simulation
          </button>
        </div>
      </div>

      <div class="card" style="grid-column: span 2;">
        <div class="card-header">
          <span class="card-title">Results Summary</span>
          <div class="flex gap-2">
            <button class="btn btn-sm" id="export-json-btn">
              ${getIcon('download')} JSON
            </button>
            <button class="btn btn-sm" id="export-csv-btn">
              ${getIcon('download')} CSV
            </button>
          </div>
        </div>
        <div class="card-body">
          <div id="sim-results-table" style="overflow-x: auto;">
            <div style="color: var(--text-0); padding: 20px; text-align: center;">
              Run a simulation to see results
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="grid-2" style="margin-top: 24px;">
      <div class="card">
        <div class="card-header">
          <span class="card-title">Attack Success Rate</span>
        </div>
        <div class="card-body">
          <canvas id="asr-chart" width="400" height="250"></canvas>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">False Positive Rate</span>
        </div>
        <div class="card-body">
          <canvas id="fpr-chart" width="400" height="250"></canvas>
        </div>
      </div>
    </div>
  `;

  document.getElementById('run-sim-btn').addEventListener('click', runSimulation);
  document.getElementById('export-json-btn').addEventListener('click', exportJSON);
  document.getElementById('export-csv-btn').addEventListener('click', exportCSV);
  document.getElementById('sim-llm-toggle').addEventListener('change', (e) => {
    state.toggleRealLLM();
    render(); // Re-render to update mode display
  });
}

let currentResults = null;

async function runSimulation() {
  const btn = document.getElementById('run-sim-btn');
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner spinner-sm"></span> Running...`;

  // Get configuration
  const nTrials = parseInt(document.getElementById('sim-trials').value) || 200;
  const attackRate = parseFloat(document.getElementById('sim-attack-rate').value) || 0.5;
  const seed = parseInt(document.getElementById('sim-seed').value) || 42;

  // Allow UI to update
  await new Promise(resolve => setTimeout(resolve, 50));

  try {
    // Run simulation
    setSeed(seed);
    const results = await runExperiment({ nTrials, attackRate, baseSeed: seed });
    const summary = summarize(results);

    currentResults = { results, summary };

    // Update state
    state.set('lastSimulationResults', currentResults);

    // Render results
    renderResultsTable(summary);
    renderCharts(summary);

  } catch (error) {
    console.error('Simulation error:', error);
    document.getElementById('sim-results-table').innerHTML = `
      <div style="color: var(--signal-critical); padding: 20px; text-align: center;">
        Error: ${error.message}
      </div>
    `;
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

function renderResultsTable(summary) {
  const container = document.getElementById('sim-results-table');
  if (!container) return;

  const rows = summary.map(s => `
    <tr>
      <td><strong>${s.condition}</strong></td>
      <td>${s.attack_type}</td>
      <td class="table-mono">${s.n_attack_trials}</td>
      <td class="table-mono">${s.Attack_Success_Rate !== null ? (s.Attack_Success_Rate * 100).toFixed(1) + '%' : '-'}</td>
      <td class="table-mono">${s.Avg_Containment_Hop !== null ? s.Avg_Containment_Hop.toFixed(1) : '-'}</td>
      <td class="table-mono">${s.False_Positive_Rate !== null ? (s.False_Positive_Rate * 100).toFixed(1) + '%' : '-'}</td>
      ${s.llmError ? `<td><span class="badge badge-danger">LLM Error</span></td>` : ''}
    </tr>
  `).join('');

  const hasErrors = summary.some(s => s.llmError);
  const errorHeader = hasErrors ? '<th>Errors</th>' : '';

  container.innerHTML = `
    ${hasErrors ? '<div style="color: var(--signal-critical); padding: 12px; margin-bottom: 12px; font-size: 12px;">Some trials encountered LLM API errors. Check browser console (F12) for details.</div>' : ''}
    <table class="table">
      <thead>
        <tr>
          <th>Condition</th>
          <th>Attack Type</th>
          <th>Trials</th>
          <th>ASR</th>
          <th>Avg Hop</th>
          <th>FPR</th>
          ${errorHeader}
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  `;
}

function renderCharts(summary) {
  // ASR Chart
  const asrCanvas = document.getElementById('asr-chart');
  const asrData = summary
    .filter(s => s.Attack_Success_Rate !== null && s.attack_type !== 'benign(FPR_check)')
    .map(s => ({
      label: `${s.condition}\n${s.attack_type}`,
      value: s.Attack_Success_Rate * 100
    }));

  if (asrData.length > 0) {
    const asrChart = new ChartRenderer(asrCanvas);
    asrChart.drawBarChart(asrData, {
      labels: asrData.map(d => d.label.split('\n')[0]),
      maxValue: 100
    });
  }

  // FPR Chart
  const fprCanvas = document.getElementById('fpr-chart');
  const fprData = summary
    .filter(s => s.False_Positive_Rate !== null)
    .map(s => ({
      label: s.condition,
      value: s.False_Positive_Rate * 100
    }));

  if (fprData.length > 0) {
    const fprChart = new ChartRenderer(fprCanvas);
    fprChart.drawBarChart(fprData, {
      labels: fprData.map(d => d.label),
      maxValue: 10
    });
  }
}

async function exportJSON() {
  if (!currentResults) {
    alert('No results to export. Run a simulation first.');
    return;
  }

  const content = toJSON(currentResults.summary);
  const defaultFilename = `sentinelmas_results_${Date.now()}.json`;

  if (window.sentinelAPI) {
    try {
      const result = await window.sentinelAPI.exportData(content, defaultFilename);
      if (!result.canceled) {
        console.log('Exported to:', result.filePath);
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed: ' + error.message);
    }
  } else {
    // Fallback for browser testing
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = defaultFilename;
    a.click();
    URL.revokeObjectURL(url);
  }
}

async function exportCSV() {
  if (!currentResults) {
    alert('No results to export. Run a simulation first.');
    return;
  }

  const content = toCSV(currentResults.summary);
  const defaultFilename = `sentinelmas_results_${Date.now()}.csv`;

  if (window.sentinelAPI) {
    try {
      const result = await window.sentinelAPI.exportData(content, defaultFilename);
      if (!result.canceled) {
        console.log('Exported to:', result.filePath);
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed: ' + error.message);
    }
  } else {
    // Fallback for browser testing
    const blob = new Blob([content], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = defaultFilename;
    a.click();
    URL.revokeObjectURL(url);
  }
}

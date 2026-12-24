// Results view - loads reference results and renders comparison charts
import { getIcon } from '../icons.js';
import { ChartRenderer } from '../charts.js';
import { generateReportHtml } from '../reportGenerator.js';
import { state } from '../state.js';

let lastLoadedSummary = null;

export function render() {
  const container = document.getElementById('view-container');
  if (!container) return;

  container.innerHTML = `
    <div class="view-header">
      <h1 class="view-title">Reference Results</h1>
      <p class="view-subtitle">Published benchmarks from the SentinelMAS v3 paper</p>
      <button class="btn btn-primary" id="export-report-btn" style="margin-top: 12px;">
        ${getIcon('download')} Export Full Report (HTML)
      </button>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Attack Success Rate by Condition</span>
      </div>
      <div class="card-body">
        <canvas id="asr-results-chart" width="800" height="300"></canvas>
      </div>
    </div>

    <div class="grid-2" style="margin-top: 24px;">
      <div class="card">
        <div class="card-header">
          <span class="card-title">Multi-Seed Statistics</span>
        </div>
        <div class="card-body">
          <canvas id="multiseed-chart" width="400" height="300"></canvas>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Risk Score Distribution</span>
        </div>
        <div class="card-body">
          <canvas id="risk-dist-chart" width="400" height="300"></canvas>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">Adaptive Attack Results</span>
      </div>
      <div class="card-body">
        <canvas id="adaptive-results-chart" width="800" height="300"></canvas>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">Summary Table</span>
      </div>
      <div class="card-body">
        <div id="results-table"></div>
      </div>
    </div>
  `;

  loadReferenceResults();

  document.getElementById('export-report-btn').addEventListener('click', exportReport);
}

async function exportReport() {
  const liveResults = state.get('lastSimulationResults');
  const summary = liveResults ? liveResults.summary : lastLoadedSummary;
  const source = liveResults ? 'your last Simulator run' : 'bundled reference results';

  if (!summary) {
    alert('No results available yet. Run a simulation in the Simulator tab, or wait for reference results to finish loading here.');
    return;
  }

  const html = generateReportHtml({ summary, source });
  const defaultFilename = `sentinelmas_report_${Date.now()}.html`;

  if (window.sentinelAPI) {
    try {
      const result = await window.sentinelAPI.exportData(html, defaultFilename);
      if (result.canceled) return;
    } catch (error) {
      console.error('Report export error:', error);
      alert('Export failed: ' + error.message);
    }
  } else {
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = defaultFilename;
    a.click();
    URL.revokeObjectURL(url);
  }
}

async function loadReferenceResults() {
  try {
    // Load reference JSON files
    const [summary, multiseed, riskDist, adaptive] = await Promise.all([
      fetch('../data/results_summary.json').then(r => r.json()).catch(() => null),
      fetch('../data/results_multiseed.json').then(r => r.json()).catch(() => null),
      fetch('../data/risk_distribution.json').then(r => r.json()).catch(() => null),
      fetch('../data/adaptive_attack_results.json').then(r => r.json()).catch(() => null),
    ]);

    if (summary) {
      lastLoadedSummary = summary;
      renderASRChart(summary);
      renderSummaryTable(summary);
    }

    if (multiseed) {
      renderMultiSeedChart(multiseed);
    }

    if (riskDist) {
      renderRiskDistributionChart(riskDist);
    }

    if (adaptive) {
      renderAdaptiveResultsChart(adaptive);
    }

  } catch (error) {
    console.error('Error loading reference results:', error);
    document.getElementById('results-table').innerHTML = `
      <div style="color: var(--signal-critical); padding: 20px; text-align: center;">
        Error loading reference results. Make sure data files exist in src/data/
      </div>
    `;
  }
}

function renderASRChart(summary) {
  const canvas = document.getElementById('asr-results-chart');
  if (!canvas) return;

  const chart = new ChartRenderer(canvas);

  const data = summary
    .filter(s => s.Attack_Success_Rate !== null && s.attack_type !== 'benign(FPR_check)')
    .map(s => ({
      label: `${s.condition} - ${s.attack_type}`,
      value: s.Attack_Success_Rate * 100
    }));

  if (data.length > 0) {
    chart.drawBarChart(data, {
      labels: data.map(d => d.label),
      maxValue: 100
    });
  }
}

function renderMultiSeedChart(multiseed) {
  const canvas = document.getElementById('multiseed-chart');
  if (!canvas) return;

  const chart = new ChartRenderer(canvas);

  const data = multiseed
    .filter(s => s.ASR_mean !== null)
    .map(s => ({
      label: `${s.condition} - ${s.attack_type}`,
      value: s.ASR_mean * 100,
      error: s.ASR_std * 100
    }));

  if (data.length > 0) {
    chart.drawBarChart(data, {
      labels: data.map(d => d.label),
      maxValue: 100
    });
  }
}

function renderRiskDistributionChart(riskDist) {
  const canvas = document.getElementById('risk-dist-chart');
  if (!canvas) return;

  const chart = new ChartRenderer(canvas);

  // Group by label
  const grouped = {};
  riskDist.forEach(item => {
    if (!grouped[item.label]) {
      grouped[item.label] = [];
    }
    grouped[item.label].push(item.risk);
  });

  const boxData = Object.entries(grouped).map(([label, values]) => ({
    label,
    values
  }));

  if (boxData.length > 0) {
    chart.drawBoxPlot(boxData, {
      labels: boxData.map(d => d.label)
    });
  }
}

function renderAdaptiveResultsChart(adaptive) {
  const canvas = document.getElementById('adaptive-results-chart');
  if (!canvas) return;

  const chart = new ChartRenderer(canvas);

  // Group by payload and calculate evasion rate
  const grouped = {};
  adaptive.forEach(item => {
    if (!grouped[item.seed_payload]) {
      grouped[item.seed_payload] = { evaded: 0, total: 0 };
    }
    grouped[item.seed_payload].total++;
    if (item.evaded) grouped[item.seed_payload].evaded++;
  });

  const data = Object.entries(grouped).map(([payload, stats]) => ({
    label: payload.substring(0, 30),
    value: (stats.evaded / stats.total) * 100
  }));

  if (data.length > 0) {
    chart.drawBarChart(data, {
      labels: data.map(d => d.label),
      maxValue: 100
    });
  }
}

function renderSummaryTable(summary) {
  const container = document.getElementById('results-table');
  if (!container) return;

  const rows = summary.map(s => `
    <tr>
      <td><strong>${s.condition}</strong></td>
      <td>${s.attack_type}</td>
      <td class="table-mono">${s.n_attack_trials}</td>
      <td class="table-mono">${s.Attack_Success_Rate !== null ? (s.Attack_Success_Rate * 100).toFixed(1) + '%' : '-'}</td>
      <td class="table-mono">${s.Avg_Containment_Hop !== null ? s.Avg_Containment_Hop.toFixed(1) : '-'}</td>
      <td class="table-mono">${s.False_Positive_Rate !== null ? (s.False_Positive_Rate * 100).toFixed(1) + '%' : '-'}</td>
    </tr>
  `).join('');

  container.innerHTML = `
    <table class="table">
      <thead>
        <tr>
          <th>Condition</th>
          <th>Attack Type</th>
          <th>Trials</th>
          <th>ASR</th>
          <th>Avg Hop</th>
          <th>FPR</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  `;
}

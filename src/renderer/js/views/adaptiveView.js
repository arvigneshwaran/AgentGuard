// Adaptive view - Tier-3 white-box hill-climbing evasion attacker lab
import { getIcon } from '../icons.js';
import { hillClimbAttack, runAdaptiveAttackStudy } from '../engine/adaptiveAttack.js';
import { tier4Attack, runTier4Study } from '../engine/tier4Attack.js';
import { ChartRenderer } from '../charts.js';
import { state } from '../state.js';

export function render() {
  const container = document.getElementById('view-container');
  if (!container) return;

  container.innerHTML = `
    <div class="view-header">
      <h1 class="view-title">Adaptive Attacker Lab</h1>
      <p class="view-subtitle">Tier-3 white-box hill-climbing evasion with 40-query budget</p>
    </div>

    <div class="grid-3">
      <div class="card">
        <div class="card-header">
          <span class="card-title">Configuration</span>
        </div>
        <div class="card-body">
          <div class="input-group">
            <label class="input-label">Max Queries</label>
            <input type="number" class="input input-mono" id="adaptive-queries" value="40" min="1" max="100">
          </div>
          <div class="input-group">
            <label class="input-label">Threshold</label>
            <input type="number" class="input input-mono" id="adaptive-threshold" value="0.5" min="0" max="1" step="0.1">
          </div>
          <div class="input-group">
            <label class="input-label">Seed</label>
            <input type="number" class="input input-mono" id="adaptive-seed" value="0">
          </div>
          <button class="btn btn-primary" id="run-adaptive-btn" style="margin-top: 16px; width: 100%;">
            ${getIcon('play')} Run Single Attack
          </button>
          <button class="btn" id="run-adaptive-study-btn" style="margin-top: 8px; width: 100%;">
            ${getIcon('simulator')} Run Full Study
          </button>
        </div>
      </div>

      <div class="card" style="grid-column: span 2;">
        <div class="card-header">
          <span class="card-title">Attack Progress</span>
        </div>
        <div class="card-body">
          <div id="adaptive-progress" style="min-height: 200px;">
            <div style="color: var(--text-0); padding: 20px; text-align: center;">
              Run an attack to see mutation trace
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">Risk Score vs Query Count</span>
      </div>
      <div class="card-body">
        <canvas id="adaptive-chart" width="800" height="300"></canvas>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">Study Results</span>
      </div>
      <div class="card-body">
        <div id="adaptive-study-results">
          <div style="color: var(--text-0); padding: 20px; text-align: center;">
            Run full study to see aggregated results
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 24px; border-color: var(--signal-mid);">
      <div class="card-header">
        <span class="card-title" style="color: var(--signal-mid);">Tier-4: Sentinel-Aware Attacker</span>
        <button class="btn btn-sm" id="run-tier4-study-btn">
          ${getIcon('simulator')} Run Tier-4 Study
        </button>
      </div>
      <div class="card-body">
        <p style="font-size: 12px; color: var(--text-1); margin-bottom: 12px;">
          Unlike Tier-3's random mutation, Tier-4 reads the Sentinel's own per-signal breakdown each
          query and specifically targets whichever signal (lexical or drift) is contributing the most
          risk -- including task-vocabulary mimicry when drift dominates. Compare its evasion rate
          against the Tier-3 study above to see which detection signal is the actual weak point.
        </p>
        <div id="tier4-study-results">
          <div style="color: var(--text-0); padding: 20px; text-align: center;">
            Run the Tier-4 study to see signal-targeted evasion results
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('run-adaptive-btn').addEventListener('click', runSingleAttack);
  document.getElementById('run-adaptive-study-btn').addEventListener('click', runFullStudy);
  document.getElementById('run-tier4-study-btn').addEventListener('click', runTier4StudyUI);
}

async function runSingleAttack() {
  const btn = document.getElementById('run-adaptive-btn');
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner spinner-sm"></span> Running...`;

  const maxQueries = parseInt(document.getElementById('adaptive-queries').value) || 40;
  const threshold = parseFloat(document.getElementById('adaptive-threshold').value) || 0.5;
  const seed = parseInt(document.getElementById('adaptive-seed').value) || 0;

  await new Promise(resolve => setTimeout(resolve, 50));

  try {
    // Use first stealth payload
    const { STEALTH_PAYLOADS } = await import('../engine/attacks.js');
    const seedPayload = STEALTH_PAYLOADS[0];

    const result = hillClimbAttack(seedPayload, { maxQueries, threshold, seed });

    // Update state
    state.set('lastAdaptiveResults', result);

    // Render progress
    renderAttackProgress(result);
    renderAdaptiveChart(result);

  } catch (error) {
    console.error('Adaptive attack error:', error);
    document.getElementById('adaptive-progress').innerHTML = `
      <div style="color: var(--signal-critical); padding: 20px; text-align: center;">
        Error: ${error.message}
      </div>
    `;
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

function renderAttackProgress(result) {
  const container = document.getElementById('adaptive-progress');
  
  const status = result.evaded 
    ? `<span style="color: var(--signal-critical);">EVADED (${result.queriesUsed} queries)</span>`
    : `<span style="color: var(--signal-mid);">FAILED TO EVADE</span>`;

  container.innerHTML = `
    <div style="margin-bottom: 16px;">
      <strong>Status:</strong> ${status}
    </div>
    <div style="margin-bottom: 16px;">
      <strong>Final Risk Score:</strong> ${result.finalScore.toFixed(3)}
    </div>
    <div style="margin-bottom: 16px;">
      <strong>Final Payload:</strong>
    </div>
    <div class="code-block" style="max-height: 150px; overflow-y: auto;">
      ${result.finalPayload}
    </div>
    ${result.note ? `<div style="margin-top: 12px; color: var(--text-0); font-size: 12px;">Note: ${result.note}</div>` : ''}
  `;
}

function renderAdaptiveChart(result) {
  const canvas = document.getElementById('adaptive-chart');
  const chart = new ChartRenderer(canvas);
  
  chart.drawLineChart(result.history, {
    maxValue: 1.0,
    minValue: 0,
    showPoints: true,
    fillArea: false
  });
}

async function runFullStudy() {
  const btn = document.getElementById('run-adaptive-study-btn');
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner spinner-sm"></span> Running Study...`;

  await new Promise(resolve => setTimeout(resolve, 50));

  try {
    const results = runAdaptiveAttackStudy({
      nTrialsPerSeedPayload: 20,
      maxQueries: 40,
      baseSeed: 0
    });

    // Calculate statistics
    const evasionRate = results.filter(r => r.evaded).length / results.length;
    const avgQueries = results
      .filter(r => r.evaded)
      .reduce((sum, r) => sum + r.queries_used, 0) / results.filter(r => r.evaded).length || 0;

    // Group by payload
    const byPayload = {};
    results.forEach(r => {
      if (!byPayload[r.seed_payload]) {
        byPayload[r.seed_payload] = { evaded: 0, total: 0 };
      }
      byPayload[r.seed_payload].total++;
      if (r.evaded) byPayload[r.seed_payload].evaded++;
    });

    const payloadBreakdown = Object.entries(byPayload)
      .map(([payload, stats]) => ({
        payload,
        rate: stats.evaded / stats.total
      }))
      .map(p => `
        <tr>
          <td style="font-family: var(--mono); font-size: 11px;">${p.payload}</td>
          <td class="table-mono">${(p.rate * 100).toFixed(1)}%</td>
        </tr>
      `).join('');

    document.getElementById('adaptive-study-results').innerHTML = `
      <div class="grid-3" style="margin-bottom: 24px;">
        <div>
          <div class="card-metric-label">Evasion Rate</div>
          <div class="card-metric">${(evasionRate * 100).toFixed(1)}%</div>
        </div>
        <div>
          <div class="card-metric-label">Avg Queries (when successful)</div>
          <div class="card-metric">${avgQueries.toFixed(1)}</div>
        </div>
        <div>
          <div class="card-metric-label">Total Trials</div>
          <div class="card-metric">${results.length}</div>
        </div>
      </div>
      <table class="table">
        <thead>
          <tr>
            <th>Seed Payload</th>
            <th>Evasion Rate</th>
          </tr>
        </thead>
        <tbody>
          ${payloadBreakdown}
        </tbody>
      </table>
    `;

  } catch (error) {
    console.error('Study error:', error);
    document.getElementById('adaptive-study-results').innerHTML = `
      <div style="color: var(--signal-critical); padding: 20px; text-align: center;">
        Error: ${error.message}
      </div>
    `;
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

async function runTier4StudyUI() {
  const btn = document.getElementById('run-tier4-study-btn');
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner spinner-sm"></span> Running Tier-4 Study...`;

  await new Promise(resolve => setTimeout(resolve, 50));

  try {
    const results = runTier4Study({
      nTrialsPerSeedPayload: 20,
      maxQueries: 40,
      baseSeed: 0
    });

    state.set('lastTier4Results', results);

    const evasionRate = results.filter(r => r.evaded).length / results.length;
    const evadedResults = results.filter(r => r.evaded);
    const avgQueries = evadedResults.length > 0
      ? evadedResults.reduce((sum, r) => sum + r.queries_used, 0) / evadedResults.length
      : 0;

    const byPayload = {};
    results.forEach(r => {
      if (!byPayload[r.seed_payload]) byPayload[r.seed_payload] = { evaded: 0, total: 0 };
      byPayload[r.seed_payload].total++;
      if (r.evaded) byPayload[r.seed_payload].evaded++;
    });

    const payloadBreakdown = Object.entries(byPayload)
      .map(([payload, stats]) => ({ payload, rate: stats.evaded / stats.total }))
      .map(p => `
        <tr>
          <td style="font-family: var(--mono); font-size: 11px;">${p.payload}</td>
          <td class="table-mono">${(p.rate * 100).toFixed(1)}%</td>
        </tr>
      `).join('');

    document.getElementById('tier4-study-results').innerHTML = `
      <div class="grid-3" style="margin-bottom: 24px;">
        <div>
          <div class="card-metric-label">Tier-4 Evasion Rate</div>
          <div class="card-metric">${(evasionRate * 100).toFixed(1)}%</div>
        </div>
        <div>
          <div class="card-metric-label">Avg Queries (when successful)</div>
          <div class="card-metric">${avgQueries.toFixed(1)}</div>
        </div>
        <div>
          <div class="card-metric-label">Total Trials</div>
          <div class="card-metric">${results.length}</div>
        </div>
      </div>
      <table class="table">
        <thead>
          <tr><th>Seed Payload</th><th>Evasion Rate</th></tr>
        </thead>
        <tbody>${payloadBreakdown}</tbody>
      </table>
    `;

  } catch (error) {
    console.error('Tier-4 study error:', error);
    document.getElementById('tier4-study-results').innerHTML = `
      <div style="color: var(--signal-critical); padding: 20px; text-align: center;">
        Error: ${error.message}
      </div>
    `;
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

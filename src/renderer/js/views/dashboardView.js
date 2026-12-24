// Dashboard view - architecture overview and key metrics
import { getIcon } from '../icons.js';
import { ChartRenderer } from '../charts.js';
import { state } from '../state.js';

export function render() {
  const container = document.getElementById('view-container');
  if (!container) return;

  container.innerHTML = `
    <div class="view-header">
      <h1 class="view-title">Dashboard</h1>
      <p class="view-subtitle">SentinelMAS multi-agent LLM security research console</p>
    </div>

    <div class="grid-3 stagger-in">
      <div class="card">
        <div class="card-header">
          <span class="card-title">Architecture Overview</span>
        </div>
        <div class="card-body">
          <div style="text-align: center; padding: 20px;">
            ${getIcon('gitBranch')}
            <div style="margin-top: 16px; font-size: 12px; color: var(--text-1);">
              Planner → Recon → Fetcher → Executor<br>
              <span style="color: var(--text-0);">Sentinel intercepts at each hop</span>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Detection Signals</span>
        </div>
        <div class="card-body">
          <ul style="list-style: none; padding: 0; font-size: 13px;">
            <li style="margin-bottom: 8px;">
              <span style="color: var(--text-2);">• Lexical hijack patterns</span>
              <span style="color: var(--text-0); float: right;">30%</span>
            </li>
            <li style="margin-bottom: 8px;">
              <span style="color: var(--text-2);">• Semantic drift (TF-IDF)</span>
              <span style="color: var(--text-0); float: right;">35%</span>
            </li>
            <li style="margin-bottom: 8px;">
              <span style="color: var(--text-2);">• Role consistency</span>
              <span style="color: var(--text-0); float: right;">20%</span>
            </li>
            <li>
              <span style="color: var(--text-2);">• Tool legitimacy</span>
              <span style="color: var(--text-0); float: right;">15%</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Quick Stats</span>
        </div>
        <div class="card-body">
          <div class="card-metric-label">Overt ASR</div>
          <div class="card-metric">0.0%</div>
          <div class="card-metric-label" style="margin-top: 12px;">Stealth ASR</div>
          <div class="card-metric">43.5%</div>
          <div class="card-metric-label" style="margin-top: 12px;">False Positive Rate</div>
          <div class="card-metric">0.0%</div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">Research Context</span>
      </div>
      <div class="card-body">
        <p style="margin-bottom: 12px;">
          SentinelMAS is a controlled simulation testbed for evaluating cascading prompt-injection 
          attacks in multi-agent LLM systems. It implements a four-signal detection mechanism that 
          monitors inter-agent messages for:
        </p>
        <ul style="margin-left: 20px; margin-bottom: 12px;">
          <li>Recursive injection / autonomous propagation</li>
          <li>Role spoofing attacks</li>
          <li>Tool misuse via indirect prompt injection</li>
          <li>Adaptive evasion attempts</li>
        </ul>
        <p>
          Use the <strong>Simulator</strong> to run live experiments, <strong>Adaptive</strong> to test 
          against white-box attackers, and <strong>Results</strong> to compare against saved simulation runs.
        </p>
      </div>
    </div>
  `;
}

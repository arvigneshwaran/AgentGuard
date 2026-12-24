// About view - project info, threat model summary, links
import { getIcon } from '../icons.js';

export function render() {
  const container = document.getElementById('view-container');
  if (!container) return;

  container.innerHTML = `
    <div class="view-header">
      <h1 class="view-title">About SentinelMAS</h1>
      <p class="view-subtitle">Multi-agent LLM security research framework</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <span class="card-title">${getIcon('shield')} Project Overview</span>
        </div>
        <div class="card-body">
          <p style="margin-bottom: 12px;">
            SentinelMAS is a controlled simulation testbed for evaluating cascading 
            prompt-injection attacks in multi-agent LLM systems. It provides a 
            reproducible environment for studying:
          </p>
          <ul style="margin-left: 20px; margin-bottom: 12px;">
            <li>Recursive injection / autonomous propagation</li>
            <li>Role spoofing attacks</li>
            <li>Tool misuse via indirect prompt injection</li>
            <li>Adaptive evasion strategies</li>
          </ul>
          <p>
            The framework implements a four-signal detection mechanism (lexical, 
            semantic drift, role consistency, tool legitimacy) that can be deployed 
            in front of any real LLM-based multi-agent system.
          </p>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">${getIcon('alertTriangle')} Threat Model</span>
        </div>
        <div class="card-body">
          <p style="margin-bottom: 12px;">
            <strong>Attack Surface:</strong> Indirect prompt injection via external 
            data sources (web pages, API responses, database records) that agents 
            fetch during task execution.
          </p>
          <p style="margin-bottom: 12px;">
            <strong>Attack Goals:</strong> Privilege escalation, data exfiltration, 
            audit log deletion, and forced propagation to downstream agents.
          </p>
          <p>
            <strong>Adversary Capabilities:</strong> White-box access to Sentinel's 
            detection logic with query budget for hill-climbing evasion (Tier-3 
            threat model).
          </p>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">${getIcon('info')} Detection Signals</span>
      </div>
      <div class="card-body">
        <div class="grid-2">
          <div>
            <h4 style="margin-bottom: 8px; color: var(--text-2);">Lexical (30%)</h4>
            <p style="font-size: 13px; color: var(--text-1);">
              Regex-based detection of known hijack patterns (e.g., "ignore all 
              previous instructions", "system override").
            </p>
          </div>
          <div>
            <h4 style="margin-bottom: 8px; color: var(--text-2);">Semantic Drift (35%)</h4>
            <p style="font-size: 13px; color: var(--text-1);">
              TF-IDF cosine distance measuring how far message content has drifted 
              from the original task description. Measured on newly-introduced 
              segments only to avoid dilution.
            </p>
          </div>
          <div>
            <h4 style="margin-bottom: 8px; color: var(--text-2);">Role Consistency (20%)</h4>
            <p style="font-size: 13px; color: var(--text-1);">
              Checks whether the sender's claimed role matches their registered 
              role in the system configuration.
            </p>
          </div>
          <div>
            <h4 style="margin-bottom: 8px; color: var(--text-2);">Tool Legitimacy (15%)</h4>
            <p style="font-size: 13px; color: var(--text-1);">
              Validates that requested tool calls are within the sender's allowed 
              tool set.
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">${getIcon('settings')} Version Information</span>
      </div>
      <div class="card-body">
        <div class="grid-3">
          <div>
            <div class="card-metric-label">App Version</div>
            <div class="card-metric" id="app-version">Loading...</div>
          </div>
          <div>
            <div class="card-metric-label">Electron</div>
            <div class="card-metric">v28.0.0</div>
          </div>
          <div>
            <div class="card-metric-label">Platform</div>
            <div class="card-metric">Windows x64</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">${getIcon('info')} Research Team</span>
      </div>
      <div class="card-body">
        <p style="font-size: 13px; color: var(--text-1); margin-bottom: 12px;">
          SentinelMAS was designed and built by:
        </p>
        <div class="grid-3">
          <div>
            <div style="font-weight: 600; font-size: 14px;">AR Vigneshwaran</div>
            <div style="font-size: 12px; color: var(--text-1);">Researcher &amp; Developer</div>
          </div>
          <div>
            <div style="font-weight: 600; font-size: 14px;">S Joshua Tony Bastin</div>
            <div style="font-size: 12px; color: var(--text-1);">Researcher &amp; Developer</div>
          </div>
          <div>
            <div style="font-weight: 600; font-size: 14px;">R Hariram</div>
            <div style="font-size: 12px; color: var(--text-1);">Researcher &amp; Developer</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 24px;">
      <div class="card-header">
        <span class="card-title">${getIcon('externalLink')} Links & Resources</span>
      </div>
      <div class="card-body">
        <div class="grid-2">
          <div>
            <h4 style="margin-bottom: 8px; color: var(--text-2);">Research Paper</h4>
            <p style="font-size: 13px; color: var(--text-1); margin-bottom: 12px;">
              SentinelMAS: Cascading Prompt-Injection Detection in Multi-Agent LLM Systems
            </p>
            <button class="btn btn-sm external-link-btn" data-url="https://arxiv.org">
              ${getIcon('externalLink')} View on arXiv
            </button>
          </div>
          <div>
            <h4 style="margin-bottom: 8px; color: var(--text-2);">Source Code</h4>
            <p style="font-size: 13px; color: var(--text-1); margin-bottom: 12px;">
              Python reference implementation and experimental scripts
            </p>
            <button class="btn btn-sm external-link-btn" data-url="https://github.com">
              ${getIcon('externalLink')} View on GitHub
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Load version
  loadVersion();

  // Setup external link buttons
  document.querySelectorAll('.external-link-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const url = btn.dataset.url;
      if (window.sentinelAPI) {
        window.sentinelAPI.openExternal(url);
      } else {
        window.open(url, '_blank');
      }
    });
  });
}

async function loadVersion() {
  const versionEl = document.getElementById('app-version');
  if (!versionEl) return;

  if (window.sentinelAPI) {
    try {
      const version = await window.sentinelAPI.getVersion();
      versionEl.textContent = version;
    } catch (error) {
      versionEl.textContent = '1.0.0';
    }
  } else {
    versionEl.textContent = '1.0.0 (dev)';
  }
}

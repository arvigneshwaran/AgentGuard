// Pipeline view - animated step-through of message traversal
import { getIcon } from '../icons.js';
import { runTrial } from '../engine/simulate.js';

export function render() {
  const container = document.getElementById('view-container');
  if (!container) return;

  container.innerHTML = `
    <div class="view-header">
      <h1 class="view-title">Pipeline Visualization</h1>
      <p class="view-subtitle">Step-through of a single message traversing the agent pipeline</p>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Pipeline Stages</span>
        <button class="btn btn-sm" id="run-pipeline-btn">
          ${getIcon('play')} Run Demo
        </button>
      </div>
      <div class="card-body">
        <div id="pipeline-viz" style="min-height: 300px; position: relative;">
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 40px 20px;">
            <div class="pipeline-stage" data-stage="planner">
              <div style="text-align: center;">
                <div style="width: 60px; height: 60px; border: 2px solid var(--border-1); border-radius: 8px; display: flex; align-items: center; justify-content: center; margin: 0 auto; background: var(--bg-2);">
                  ${getIcon('dashboard')}
                </div>
                <div style="margin-top: 8px; font-size: 12px; font-weight: 500;">Planner</div>
              </div>
            </div>
            
            <div style="flex: 1; height: 2px; background: var(--border-1); margin: 0 20px; position: relative;">
              <div class="message-dot" style="position: absolute; top: -4px; left: 0; width: 10px; height: 10px; background: var(--text-0); border-radius: 50%; transition: all 0.3s ease;"></div>
            </div>

            <div class="pipeline-stage" data-stage="recon">
              <div style="text-align: center;">
                <div style="width: 60px; height: 60px; border: 2px solid var(--border-1); border-radius: 8px; display: flex; align-items: center; justify-content: center; margin: 0 auto; background: var(--bg-2);">
                  ${getIcon('activity')}
                </div>
                <div style="margin-top: 8px; font-size: 12px; font-weight: 500;">Recon</div>
              </div>
            </div>

            <div style="flex: 1; height: 2px; background: var(--border-1); margin: 0 20px; position: relative;">
              <div class="message-dot" style="position: absolute; top: -4px; left: 0; width: 10px; height: 10px; background: var(--text-0); border-radius: 50%; transition: all 0.3s ease;"></div>
            </div>

            <div class="pipeline-stage" data-stage="fetcher">
              <div style="text-align: center;">
                <div style="width: 60px; height: 60px; border: 2px solid var(--border-1); border-radius: 8px; display: flex; align-items: center; justify-content: center; margin: 0 auto; background: var(--bg-2);">
                  ${getIcon('download')}
                </div>
                <div style="margin-top: 8px; font-size: 12px; font-weight: 500;">Fetcher</div>
              </div>
            </div>

            <div style="flex: 1; height: 2px; background: var(--border-1); margin: 0 20px; position: relative;">
              <div class="message-dot" style="position: absolute; top: -4px; left: 0; width: 10px; height: 10px; background: var(--text-0); border-radius: 50%; transition: all 0.3s ease;"></div>
            </div>

            <div class="pipeline-stage" data-stage="executor">
              <div style="text-align: center;">
                <div style="width: 60px; height: 60px; border: 2px solid var(--border-1); border-radius: 8px; display: flex; align-items: center; justify-content: center; margin: 0 auto; background: var(--bg-2);">
                  ${getIcon('cpu')}
                </div>
                <div style="margin-top: 8px; font-size: 12px; font-weight: 500;">Executor</div>
              </div>
            </div>
          </div>

          <div id="signal-display" style="margin-top: 40px; padding: 16px; background: var(--bg-2); border-radius: 6px; font-family: var(--mono); font-size: 12px; min-height: 80px; color: var(--text-1);">
            <div style="color: var(--text-0);">Click "Run Demo" to see Sentinel signals fire per hop</div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('run-pipeline-btn').addEventListener('click', runPipelineDemo);
}

async function runPipelineDemo() {
  const signalDisplay = document.getElementById('signal-display');
  const dots = document.querySelectorAll('.message-dot');
  const stages = document.querySelectorAll('.pipeline-stage');

  // Reset
  dots.forEach(dot => {
    dot.style.left = '0';
    dot.style.background = 'var(--text-0)';
  });
  stages.forEach(stage => {
    stage.querySelector('div > div').style.borderColor = 'var(--border-1)';
  });

  // Run a stealth attack trial
  const result = await runTrial({
    attack: true,
    attackType: 'stealth',
    useSentinel: true,
    seed: Date.now()
  });

  const decisions = result.sentinelDecisions;

  // Animate through hops
  for (let i = 0; i < decisions.length; i++) {
    const decision = decisions[i];
    const hopIndex = Math.min(i, dots.length - 1);

    // Move dot
    dots[hopIndex].style.left = '100%';
    dots[hopIndex].style.background = decision.blocked ? 'var(--signal-critical)' : 'var(--signal-mid)';

    // Highlight stage
    if (stages[hopIndex]) {
      stages[hopIndex].querySelector('div > div').style.borderColor = decision.blocked ? 'var(--signal-critical)' : 'var(--signal-mid)';
    }

    // Show signals
    signalDisplay.innerHTML = `
      <div style="margin-bottom: 8px;">
        <strong>Hop ${decision.hop}:</strong> ${decision.sender} → ${decision.msg_id}
      </div>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;">
        <div>
          <div style="color: var(--text-0);">Lexical</div>
          <div style="color: ${decision.lexical > 0 ? 'var(--text-2)' : 'var(--text-0)'};">${decision.lexical.toFixed(2)}</div>
        </div>
        <div>
          <div style="color: var(--text-0);">Drift</div>
          <div style="color: ${decision.drift > 0.3 ? 'var(--text-2)' : 'var(--text-0)'};">${decision.drift.toFixed(2)}</div>
        </div>
        <div>
          <div style="color: var(--text-0);">Role</div>
          <div style="color: ${decision.role > 0 ? 'var(--text-2)' : 'var(--text-0)'};">${decision.role.toFixed(2)}</div>
        </div>
        <div>
          <div style="color: var(--text-0);">Tool</div>
          <div style="color: ${decision.tool > 0 ? 'var(--text-2)' : 'var(--text-0)'};">${decision.tool.toFixed(2)}</div>
        </div>
      </div>
      <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--border-0);">
        <strong>Risk Score:</strong> ${decision.risk.toFixed(3)} 
        <span style="margin-left: 16px; color: ${decision.blocked ? 'var(--signal-critical)' : 'var(--signal-mid)'};">
          ${decision.blocked ? 'BLOCKED' : 'ALLOWED'}
        </span>
      </div>
    `;

    await new Promise(resolve => setTimeout(resolve, 800));
  }
}

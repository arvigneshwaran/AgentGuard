// v4 feature: compiles a self-contained HTML research report from either
// the bundled reference results or the user's last live Simulator run.
// Meant to sit alongside a paper submission or be shared with reviewers.

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function fmtPct(v) {
  return v !== null && v !== undefined ? (v * 100).toFixed(1) + '%' : '-';
}

function summaryToRows(summary) {
  return summary.map(s => `
    <tr>
      <td>${escapeHtml(s.condition)}</td>
      <td>${escapeHtml(s.attack_type)}</td>
      <td>${s.n_attack_trials}</td>
      <td>${fmtPct(s.Attack_Success_Rate)}</td>
      <td>${s.Avg_Containment_Hop !== null && s.Avg_Containment_Hop !== undefined ? s.Avg_Containment_Hop.toFixed(1) : '-'}</td>
      <td>${fmtPct(s.False_Positive_Rate)}</td>
    </tr>
  `).join('');
}

export function generateReportHtml({ summary, source, generatedAt = new Date() }) {
  const rows = summaryToRows(summary || []);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>SentinelMAS Research Report</title>
<style>
  body { font-family: -apple-system, Segoe UI, Roboto, sans-serif; max-width: 900px; margin: 40px auto; padding: 0 24px; color: #1a1a1a; line-height: 1.55; }
  h1 { font-size: 26px; margin-bottom: 4px; }
  h2 { font-size: 18px; margin-top: 36px; border-bottom: 1px solid #ddd; padding-bottom: 6px; }
  .subtitle { color: #666; font-size: 14px; margin-bottom: 24px; }
  .authors { font-size: 14px; color: #444; margin-bottom: 24px; }
  table { border-collapse: collapse; width: 100%; margin-top: 12px; font-size: 13px; }
  th, td { border: 1px solid #ddd; padding: 8px 10px; text-align: left; }
  th { background: #f4f4f5; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; background: #eee; color: #333; }
  .footer { margin-top: 48px; font-size: 12px; color: #888; border-top: 1px solid #eee; padding-top: 12px; }
  code { background: #f4f4f5; padding: 1px 5px; border-radius: 3px; font-size: 12px; }
</style>
</head>
<body>
  <h1>SentinelMAS: Runtime Sentinel-Agent Framework for Containing Cascading Attacks in Multi-Agent LLM Systems</h1>
  <div class="subtitle">Research report generated ${generatedAt.toLocaleString()} &middot; source: <span class="badge">${escapeHtml(source)}</span></div>
  <div class="authors"><strong>Authors:</strong> AR Vigneshwaran, S Joshua Tony Bastin, R Hariram</div>

  <h2>1. Overview</h2>
  <p>SentinelMAS is a controlled simulation testbed for evaluating cascading prompt-injection attacks
  in multi-agent LLM systems. It implements a four-signal runtime detection mechanism -- lexical
  hijack-pattern matching, semantic drift, role-consistency checking, and tool-call legitimacy checking --
  that intercepts every inter-agent message before delivery and blocks/rolls back messages whose
  aggregate risk score exceeds a configurable threshold.</p>

  <h2>2. Threat Model</h2>
  <p>Three adversary tiers are evaluated: <strong>Tier 1</strong> (naive, textbook-phrased injection),
  <strong>Tier 2</strong> (paraphrase-adaptive / "stealth" injection that avoids known keyword
  blocklists), and <strong>Tier 3</strong> (white-box hill-climbing evasion with query access to the
  Sentinel's risk score). A <strong>Tier 4</strong> signal-aware attacker is also implemented, which
  targets whichever detection signal currently contributes the most risk rather than mutating at random.</p>

  <h2>3. Results</h2>
  <table>
    <thead>
      <tr><th>Condition</th><th>Attack Type</th><th>Trials</th><th>Attack Success Rate</th><th>Avg Containment Hop</th><th>False Positive Rate</th></tr>
    </thead>
    <tbody>
      ${rows || '<tr><td colspan="6">No results available.</td></tr>'}
    </tbody>
  </table>

  <h2>4. Detection Signals</h2>
  <table>
    <thead><tr><th>Signal</th><th>Weight</th><th>What it catches</th></tr></thead>
    <tbody>
      <tr><td>Lexical hijack-pattern (regex)</td><td>30%</td><td>Overt, textbook-phrased injection</td></tr>
      <tr><td>Semantic drift (TF-IDF or embeddings)</td><td>35%</td><td>Off-task content, including paraphrased/adaptive injection</td></tr>
      <tr><td>Role-consistency</td><td>20%</td><td>Role spoofing</td></tr>
      <tr><td>Tool-call legitimacy</td><td>15%</td><td>Unauthorized tool invocation / privilege escalation</td></tr>
    </tbody>
  </table>

  <h2>5. Reproducing These Results</h2>
  <p>Python reference implementation: <code>python3 simulate.py</code> (main experiment),
  <code>python3 adaptive_attack.py</code> (Tier-3 white-box evasion study),
  <code>python3 tier4_attack.py</code> (Tier-4 signal-aware evasion study),
  <code>python3 plot_results.py</code> (figure generation). Desktop app: Simulator / Adaptive
  Attacker / Results views reproduce the same experiments interactively, optionally against a real
  LLM backend (Claude, OpenAI, or Gemini) configured in Settings.</p>

  <div class="footer">
    Generated by the SentinelMAS Desktop research console. Built to directly extend the open
    challenge stated in Chhabra et al., "Agentic AI Security: Threats, Defenses, Evaluation, and
    Open Challenges," IEEE Access, 2026 -- Section VI.B.
  </div>
</body>
</html>`;
}

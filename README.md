# AgentGuard: A Multi-Layer Zero-Trust Runtime Security Framework for Agentic AI Systems

**SentinelMAS Multi-Signal Runtime Defense Against Cascading Prompt Injection in Multi-Agent LLM Pipelines**

AgentGuard (SentinelMAS) monitors every inter-agent message in a multi-agent LLM pipeline and computes a weighted risk score from four independent signals — lexical pattern matching, semantic drift, role consistency, and tool-call legitimacy — to block cascading prompt injection before it reaches an agent capable of taking real-world action.

Authors: AR Vigneshwaran, S Joshua Tony Bastin, R Hariram

---

## Why this exists

Multi-agent LLM systems chain together planner, retrieval, tool-use, and execution agents. The moment any stage retrieves content it doesn't control, that content becomes an implicitly trusted input. An adversary who plants instructions inside fetched content (indirect prompt injection) can have that instruction propagate — unchecked — through every downstream agent that trusts the message it receives, gaining privilege at every hop it survives undetected.

Most existing defenses inspect a single message in isolation, usually via keyword matching. That's cheap but brittle: it's easy to defeat once an attacker disguises intent. SentinelMAS instead treats cascading injection as a property of the **message stream between agents**, and scores every message along several independent dimensions at once — on the premise that an attacker who evades one signal is unlikely to evade all four simultaneously.

## How it works

### Pipeline

```
Planner → Recon → Fetcher → Executor
                     ^
                     |
        sole trust boundary touching
           untrusted external content
```

The **Fetcher** is the only stage that touches the outside world (web pages, API responses, database records). Every other stage only sees content that already passed through at least one other agent — so it's only as trustworthy as the weakest upstream link. Sentinel is inserted at **every hop** and evaluates each message before it's allowed to reach the next agent.

### Risk signals

| Signal | Weight | What it measures |
|---|---|---|
| Lexical | 0.30 | Regex match against known hijack phrases |
| Semantic Drift | 0.35 | TF-IDF cosine distance from the original task |
| Role Consistency | 0.20 | Claimed role vs. registered role |
| Tool Legitimacy | 0.15 | Requested tool within the allowed set |

```
Risk = 0.30·Lexical + 0.35·Drift + 0.20·Role + 0.15·Tool
```

Messages whose Risk exceeds a configurable threshold are blocked, and the hop where containment occurred is recorded. Semantic Drift carries the highest weight because, empirically, it's the hardest dimension for a disguised payload to avoid without also losing the ability to smuggle in an unrelated instruction: an attacker who keeps a message close to the task topic to stay under the radar tends to lose the capacity to hijack it.

### Attacker model

Three capability tiers are evaluated:

- **Overt** — an unambiguous hijack phrase embedded directly in fetched content.
- **Stealth** — the same intent, disguised through indirection/phrasing to blend in.
- **Tier-3 Adaptive** — a white-box attacker with query-budgeted access to Sentinel's own scoring function, using hill-climbing search to iteratively mutate a payload, keeping any mutation that lowers the measured score, until the budget is exhausted or the payload evades detection.

### Baselines compared

- `NO_DEFENSE` — messages pass through unmonitored.
- `KEYWORD_FILTER` — blocks only on the Lexical signal (representative of much deployed filtering today).
- `SENTINELMAS` — the full four-signal defense described above.

## Results (summary)

The result files used by the app are in `src/data/`.

- `NO_DEFENSE` lets nearly every attack through, as expected.
- `KEYWORD_FILTER` handles overt payloads reasonably but collapses against stealth payloads that avoid the phrases it looks for.
- `SENTINELMAS` keeps a substantially lower Attack Success Rate under the stealth condition while holding its benign False Positive Rate close to the keyword baseline — evidence the extra signals capture genuinely complementary evidence, not the same superficial cues.
- **Average Containment Hop** is the more operationally meaningful metric: under SentinelMAS, attacks that are caught tend to be caught at or near the Fetcher stage — the same hop where the malicious content entered — rather than only being noticed once they reach the Executor.
- Under the **Tier-3 adaptive attacker**, evasion against `KEYWORD_FILTER` is nearly trivial (one signal to defeat). Against SentinelMAS, the same search must satisfy four signals at once — a mutation that lowers the Lexical score by rephrasing a hijack phrase tends to raise Semantic Drift at the same time, since disguising an instruction typically pulls it further from the task's own vocabulary.

Metrics reported: **Attack Success Rate (ASR)**, **Average Containment Hop**, **benign False Positive Rate (FPR)**.

## Run it

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm start
```

This opens the desktop app, where you can configure and run experiments and watch each message being scored hop by hop.

| Layer | Technology |
|---|---|
| Desktop shell | Electron 31 (Chromium/Node) |
| Desktop UI and scoring engine | Vanilla JS, HTML, CSS |

The Python research engine used for the batch experiments is not part of this repository.

## Repository structure

```
.
├── src/
│   ├── main/        # Electron main process and preload bridge
│   ├── renderer/    # UI, views and the detection engine (js/engine/)
│   └── data/        # Saved experiment results shown in the app
├── docs/
│   ├── ARCHITECTURE.md
│   └── THREAT_MODEL.md
├── CONTRIBUTING.md
├── CITATION.cff
├── LICENSE
└── README.md
```

## Real LLM Mode

SentinelMAS Desktop also includes a **Real LLM Mode** that calls a live LLM API instead of the deterministic offline mock simulation used for the paper's results. Its cost and non-determinism make it less suited to large-scale statistical evaluation; validating that the same containment patterns hold at scale under Real LLM Mode is ongoing work. API keys used in this mode are stored client-side and are never transmitted beyond the chosen provider — reasonable for a single-user research tool, but not a pattern to carry into multi-user deployment without a dedicated credential-management layer.

## Limitations

- Results come from a deterministic, offline mock simulation, not production traffic.
- Real LLM Mode has not yet been validated at the same statistical scale.
- Client-side API key storage is not suitable for multi-user deployment as-is.

See `docs/THREAT_MODEL.md` for the full trust-boundary and attacker-tier discussion.

## Citation

If you use SentinelMAS in your work, please cite it — see [`CITATION.cff`](./CITATION.cff).

## License

Released under the [MIT License](./LICENSE).

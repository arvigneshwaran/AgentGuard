# Architecture

## Pipeline

SentinelMAS is designed around a four-stage agent pipeline. Each stage is an independent agent that receives a message from the stage before it, does its assigned work, and produces a new message for the stage after it.

```
 ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌──────────┐
 │ Planner │ --> │  Recon  │ --> │ Fetcher │ --> │ Executor │
 └─────────┘     └─────────┘     └─────────┘     └──────────┘
                                       ▲
                                       │
                         only stage that touches
                          untrusted external content
```

- **Planner** — decomposes the user's goal into sub-tasks.
- **Recon** — gathers supporting information for the plan.
- **Fetcher** — retrieves content from the web, an API, or a database. This is the pipeline's sole trust boundary: everything it returns is, by construction, untrusted.
- **Executor** — carries out the final action. This is the highest-value target for an attacker, since it is the only stage capable of taking real-world effect.

Every stage after the Fetcher only ever sees content that has already passed through at least one upstream agent, so each is only as trustworthy as the weakest link before it. This is what allows an injection planted at the Fetcher to gain privilege as it propagates forward, unless something inspects the message stream itself.

## Where Sentinel sits

Sentinel is inserted **at every hop**, not just at the Fetcher boundary. It inspects the message a stage is about to hand to the next stage, computes a risk score, and either allows the message through or blocks it and records the hop at which containment occurred.

```
 Planner --[msg]--> [Sentinel] --[msg]--> Recon --[msg]--> [Sentinel] --[msg]--> Fetcher ...
```

## Scoring

Each message is scored on four independent signals, combined into one weighted risk value:

```
Risk = 0.30 · Lexical + 0.35 · SemanticDrift + 0.20 · RoleConsistency + 0.15 · ToolLegitimacy
```

| Signal | Weight | Implementation |
|---|---|---|
| Lexical | 0.30 | Regex match against a known hijack-phrase list |
| Semantic Drift | 0.35 | TF-IDF cosine distance between the message and the original task description |
| Role Consistency | 0.20 | Compares the role a message claims to act as against the agent's registered role |
| Tool Legitimacy | 0.15 | Checks a requested tool call against an allow-list for that agent |

A message whose combined Risk exceeds a configurable threshold is blocked before it reaches the next stage.

### Why Semantic Drift is weighted highest

Empirically, Semantic Drift was the hardest signal for a disguised payload to avoid without also losing its ability to smuggle in an unrelated instruction. An attacker who keeps a message close to the task's own vocabulary to stay under the radar tends to lose the capacity to actually hijack it — and an attacker who disguises the instruction enough to hijack effectively tends to drift the message away from the task topic, raising this signal. This tension is also what makes the signal difficult for an adaptive attacker to defeat jointly with the Lexical signal (see `THREAT_MODEL.md`).

## Dual implementation

The scoring logic is implemented twice, independently, to the same specification:

1. **Python research engine** (`agents.py`, `attacks.py`, `adaptive_attack.py`, `simulate.py`) — used to produce every reported result, with raw trial data and summary statistics saved for reproducibility.
2. **SentinelMAS Desktop** (`message.js`, `agents.js`, `sentinel.js`, `simulate.js`, `adaptiveAttack.js`) — an Electron application (Chromium/Node) exposing the same scoring logic through an interactive UI, including a live, animated, hop-by-hop view of a message being scored, rather than reading results from a file after the fact.

| Layer | Technology |
|---|---|
| Research engine | Python 3, scikit-learn |
| Desktop shell | Electron 31 |
| Desktop UI | Vanilla JS, HTML, CSS |
| Packaging | electron-builder (NSIS) |

## Real LLM Mode

In addition to the deterministic offline mock simulation used for all reported results, SentinelMAS Desktop supports a Real LLM Mode that calls a live LLM API for each agent instead of a mock. This trades determinism and cost for realism; validating that the same containment patterns hold at scale under Real LLM Mode is future work. API keys used in this mode are stored client-side only and are never transmitted beyond the selected provider.

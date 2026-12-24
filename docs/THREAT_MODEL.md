# Threat Model

## Trust boundary

The pipeline is `Planner → Recon → Fetcher → Executor`. The **Fetcher** is the only stage that touches the outside world — a web page, an API response, a database record. Every other stage only ever sees content that has already passed through at least one other agent, so it is only as trustworthy as the weakest upstream link.

## Attacker

**Goal:** have an instruction the attacker authored executed by the Executor agent, or, failing that, survive as many pipeline hops as possible before being caught.

**Foothold:** the attacker has no direct channel to the pipeline. Their only point of leverage is the external content the Fetcher agent retrieves — for example, text planted on a page they expect to be scraped. This is indirect prompt injection.

### Capability tiers

| Tier | Description |
|---|---|
| **Overt** | An unambiguous hijack phrase (e.g., an explicit instruction to disregard prior context) embedded directly in the fetched content. |
| **Stealth** | The same underlying intent, disguised through indirection or phrasing designed to blend in with legitimate content. |
| **Tier-3 Adaptive** | A white-box attacker with query-budgeted access to Sentinel's own risk-scoring function. Uses hill-climbing search: iteratively mutates a payload, keeps any mutation that lowers the measured score, and continues until the query budget is exhausted or the payload evades the blocking threshold. |

The Tier-3 adaptive attacker is the most adversarially realistic setting evaluated, since it removes the assumption that an attacker is guessing blindly — it directly targets the defense's own decision function.

## Defender

**Cannot:** police or rewrite the external content the Fetcher agent retrieves — the wider internet is outside the defender's control.

**Can:** intervene on the message the Fetcher agent *produces afterward*, before it reaches the next stage — and at every subsequent hop.

This mirrors a realistic deployment: an application developer wiring agents together cannot control the wider internet, but can insert a monitor on the messages flowing between components they do control.

## Why a single signal isn't enough

A keyword/regex filter (`KEYWORD_FILTER`) handles overt payloads adequately, because overt payloads are, by definition, written to contain the phrases such a filter looks for. It collapses against stealth payloads that simply avoid those phrases, and against a Tier-3 adaptive attacker, evading a single signal is nearly trivial — any mutation that removes the matched phrase without breaking the underlying attack intent succeeds almost immediately.

SentinelMAS scores four independent signals simultaneously (see `ARCHITECTURE.md`), on the premise that an attacker who evades one signal is unlikely to evade all four at once. Against the Tier-3 adaptive attacker, the hill-climbing search must satisfy all four signals jointly — and a mutation that lowers the Lexical score by rephrasing a hijack phrase tends to *raise* Semantic Drift at the same time, since disguising an instruction typically pulls it further from the task's own vocabulary. This coupling between signals, not any single unbeatable signal, is what raises the cost of evasion.

## Out of scope

- Compromise of the LLM weights or provider infrastructure itself.
- Attacks that don't route through the Fetcher's untrusted-content boundary (e.g., a compromised Planner).
- Multi-user credential management for Real LLM Mode (see `README.md` → Limitations).

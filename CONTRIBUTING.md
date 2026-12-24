# Contributing to SentinelMAS

Thanks for your interest in improving SentinelMAS. This repository holds the Electron desktop app and its JavaScript detection engine.

## Ways to contribute

- **Bug reports** — open an issue with steps to reproduce and expected vs. actual behavior.
- **New attack payloads or attacker tiers** — additions to `src/renderer/js/engine/attacks.js` / `adaptiveAttack.js` that stress-test the four detection signals are especially welcome.
- **New detection signals** — if proposing a fifth signal, include a rationale for its weight and evidence it captures evidence the existing four don't.
- **Real LLM Mode** — help validating containment patterns hold at scale under live LLM calls.
- **Docs** — clarifications to `docs/ARCHITECTURE.md` or `docs/THREAT_MODEL.md` are always useful.

## Development setup

```bash
npm install
npm start
```

## Pull requests

1. Fork and branch from `main`.
2. Keep changes focused — one concern per PR.
3. If you touch scoring logic, include before/after ASR, Average Containment Hop, and FPR numbers from the Simulator page in the PR description.
4. Update relevant docs (`README.md`, `docs/ARCHITECTURE.md`, `docs/THREAT_MODEL.md`) if behavior changes.

## Code of conduct

Be respectful, assume good faith, and keep discussion focused on the work. This is a security research project — please report any vulnerability found in SentinelMAS itself privately rather than in a public issue.

# Gemini SDD review pilot

## Specify / Clarify
Provide a manually triggered independent review of public repository specifications. No automatic commits, PR comments, merges, or SEI access. API billing is independent of Google AI Pro; operator must confirm quota before dispatch. Model availability must be verified.

## Plan
Run a trusted workflow on main only, with read-only repository permissions, one concurrent run, a single bounded request, no retries, and no third-party actions. Send only a fixed synthetic SDD example in the initial connectivity test. Keep model output out of logs; validate response shape and report status only. Never send secrets in prompt or URL.

## Tasks
- [x] Specify pilot and acceptance criteria.
- [ ] Review workflow and merge with maintainer approval.
- [ ] Dispatch once and verify API response.
- [ ] Specify separate public-code review phase with explicit input allowlist and output handling.

## Acceptance / traceability
R1 manual-only and main-only: inspect workflow trigger and job condition.
R2 no write permissions: inspect permissions.
R3 one request, bounded output, timeout: inspect Python request and job timeout.
R4 no credentials or response in logs: inspect exception handling and synthetic payload.
R5 actual connectivity: successful workflow run required; not yet verified.

## ADR
Use a synthetic smoke test before granting model access to repository content. No autonomous code writes in pilot. AI-assisted implementation.

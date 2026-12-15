# SEI-AUTO constitution — v1.0
2026-12-06 | Original MIT documentation | AI assistance: ChatGPT
Status: active on integration/v1 only. Historical tasks below describe the initial proposal. See specs/v1.md for current acceptance criteria.

## Principles
C1. Independent implementation under repository MIT; retain notices. External behavior references are not permission to copy code, assets or text. Record URL, version/date, license and permitted use before importing anything; unknown license means no reuse.
C2. Synthetic fixtures only. No credentials, personal/internal data, real SEI operations, telemetry or external publishing. No artificial adoption metrics. No applications or acceptance of terms on behalf of maintainers.
C3. Offline and least privilege by default. Explicit opt-in and separate reviewed specification for any future network capability. No real SEI host permissions or writes in this phase. Fail closed; fixed errors must not echo input. Bound resource consumption.
C4. SDD order: constitution, source/license inventory, spec, clarify, plan, tasks, implement, verify, requirement-test matrix and ADR. Each requirement has stable ID and acceptance evidence. Unknowns remain explicit; no claims of real compatibility from synthetic fixtures.
C5. Exclusive branches by front; inspect existing PRs/specs first. No duplicate PR, overwrite or final merge without authorization. Record AI assistance. Verify exact head SHA, tests and CI; distinguish planned, inspected and executed.
C6. Accessible UI, isolation and regression tests before browser integration. Quality overrides indicative 30-day target. Release and publication require separate approval.

## Governance / ADR-G01
One shared constitution with local specifications that may strengthen but not weaken it. Proposed changes require review and reconciliation of affected specs. Prefer pure boundaries before transport or DOM coupling. Tradeoff: additional review before integration.

## Source and license inventory (initial)
| Source | Status | Permitted use |
|---|---|---|
| Repository LICENSE, main, inspected 2026-12-06 | MIT | Original project code/docs with notice |
| README, main, inspected 2026-12-06 | Repository MIT | Current offline CLI scope |
| PR #9 specs/core-mv3/spec.md and adapter-contract.md | Original MIT proposals, inspected | Review synthetic boundary; not real selectors |
| PR #8 specs/offline-api/spec.md | Original MIT proposal, inspected | Review capability descriptor |
| PR #10 functional inventory | PR description inspected; detailed source audit pending | Reference only, no copying |
| PR #11 MCP/n8n | PR description inspected; protocol sources/licenses pending | Specification only |
| SEI Pro Lab, SEI++, ANTAQ Pro | Exact versions and licenses not fully verified | No code/assets reuse; behavior research only |
| Chrome manifest documentation | Referenced by #9; license not independently verified | Reference only |
| Build dependencies | License audit pending | No new dependency approval |

## Spec / clarify
G1: every front reconciles local SDD against C1–C6.
G2: integration preserves CLI privacy, bounded CSV import, Windows/Linux CI and pure API contract.
G3: synthetic adapter proposal #9 uses explicit fixture-v4/v5, fresh normalized records, fixed errors, no I/O. Limits and schema remain proposed until review; no real compatibility claim.
G4: MCP/n8n consumes approved API only; no network or credentials in current scope.
Clarification: this document proposes gates, not approval of pending PRs or protocols. No legal deadline calculation implied.

## Plan and tasks
- [x] Inspect open PR metadata, README, LICENSE, #8/#9 specs and integration branch search.
- [x] Draft global constitution and initial inventory.
- [ ] Review and reconcile #8–#11 local specs; finish source/license inventory.
- [ ] Isolated integration of #4/#5/#6/#8; resolve shared CLI changes, verify fixed errors and bounded memory, run synthetic regression and package CI.
- [ ] Review #9 synthetic adapter contract with #10 before implementation.
- [ ] Review #11 transport contracts after #8; Gemini #7 stays inactive pending cost authorization.
- [ ] Bilingual documentation, distribution readiness and genuine adoption evidence; no external publishing.

## Implement
Documentation only; no runtime changes.
## Requirement-test matrix
| Requirement | Acceptance evidence | Status |
|---|---|---|
| G1 | Review local specs against C1–C6 | Pending |
| G2 | Combined synthetic CLI/API tests and exact-head CI on Windows/Linux | Pending |
| G3 | Equivalent fixtures, malformed/oversized inputs, immutability and no I/O | Planned |
| G4 | Offline adapter contract and synthetic transport tests | Planned |

## Verify
2026-12-06: README, LICENSE, open PR metadata and #8/#9 specifications inspected. Global constitution paths returned 404 on main. No runtime tests executed for this documentation proposal; combined integration and CI pending. No claim of complete repository tree inspection.

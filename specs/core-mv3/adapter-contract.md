# SDD — Synthetic adapter boundary (proposal)
2026-12-06. Original MIT specification, assisted by ChatGPT.
## Constitution
Local constitution in spec.md applies. Global reconciliation and contract review required before implementation.
## Sources/licenses
Repository LICENSE (MIT); local spec.md and functional inventory PR #10 (original MIT proposals). No external implementation, selectors or third-party assets used.
## Spec
A1: A pure adapter accepts an explicitly selected synthetic profile ("fixture-v4" or "fixture-v5") and a fixture object; these names do not imply real SEI compatibility.
A2: Successful normalization returns a fresh list of records with opaque synthetic id, plain-text title and state ("pending", "active", "closed" or "unknown"). No dates, documents or real identifiers in this increment.
A3: Reject unknown profile, malformed input and duplicate ids with fixed error codes, without echoing input. No partial output on error.
A4: No DOM access, network, storage, mutation of input or write operations. Rendering is outside this boundary.
## Clarify
Fixture layouts are invented, not reverse-engineered: v4 uses {items:[{key,label,status}]} and v5 uses {rows:[{id,title,state}]}. Both use the same state vocabulary. Unknown state strings normalize to unknown; missing/non-string fields reject. IDs and titles must be nonempty strings; IDs compare exactly. Proposed limits: 1000 records, id 64 and title 256 UTF-16 code units; reject excess. No automatic profile detection. Functional F01/F02/F04 in PR #10 can consume normalized records only after review; F03 dates require separate contract.
## Plan
Review this contract with integration and functional fronts; then implement pure normalization in an isolated module and synthetic tests. Keep the existing manifest unchanged. Later propose DOM reader and isolated rendering separately; do not infer real selectors.
## Tasks
- [x] Propose boundary and acceptance matrix.
- [ ] Review with orchestration and functional front.
- [ ] Reconcile global constitution.
- [ ] Implement approved contract and run synthetic tests.
- [ ] Verify CI and record exact commit evidence.
## Implement
Documentation only. No runtime changes.
## ADR-002
Use explicit synthetic profiles and pure normalization before DOM integration. Reject unsupported layouts rather than guess. This enables functional tests without host permissions or assumptions about real SEI versions.
## Requirement-test matrix (planned)
| Requirement | Synthetic acceptance |
|---|---|
| A1 | Equivalent v4/v5 fixtures yield identical normalized values; unsupported profile rejects |
| A2 | Output contains only defined fields, unknown state normalized, fresh objects on repeated calls |
| A3 | Missing fields, duplicate ids, oversized arrays/strings reject with fixed codes and no partial result |
| A4 | Frozen fixture remains unchanged; no browser globals or I/O required |
## Verify
Reviewed PR #9 shell and PR #10 functional inventory and main tree on 2026-12-06. No adapter tests executed; contract not approved. Existing shell CI is not evidence for this proposal.

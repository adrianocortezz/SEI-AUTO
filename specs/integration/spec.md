# SDD — Isolated integration gate (proposal)
2026-12-09. Independent MIT documentation; AI assistance: ChatGPT.
## Constitution and sources
Apply C1–C6 in .specify/memory/constitution.md. Source inventory: repository PRs #4, #5, #6, #8 and #9, tree and spec inspection at the revisions below. No external code or assets reused. Build dependency license audit remains open.
## Spec and clarify
I1: preserve fixed CLI errors without echoing synthetic input.
I2: bound CSV bytes and records, including configurable limits; reject invalid limits before opening files. Absolute ceilings and chunk size require review of #5 and QA proposal; no implicit approval.
I3: preserve Windows/Linux test coverage and offline packaging smoke tests.
I4: preserve fresh JSON-compatible offline capability descriptor; no I/O or new runtime dependency.
I5: keep MV3 shell independent; no host permissions, network or real SEI operations.
## Plan and tasks
- [x] Pin observed heads and inspect trees.
- [ ] Review overlapping patches #4/#5 and resolve privacy/limit conflicts on agent/integration/combined-validation only.
- [ ] Incorporate #6 and #8 after conflict review; record resulting SHA and parent revisions.
- [ ] Run synthetic regression and exact-head CI; do not invoke publishing workflows.
- [ ] Review MV3 separately before extending integration scope.
## Pinned inputs (observed 2026-12-09)
- main: 2708cc0d86d785d2475ec532aedf9d6bd07134d9
- #4: bd7e2e4618501f2d8e1ccc2948cd3bc4c03daeba
- #5: b8194fed181a26ac8d5f71363727948659bae7b2
- #6: 3311f49b37187d793756db7ae196a703cd763b5f
- #8: c2a7a0fd98983397fbd10c40ef58c25b3891b396
- #9 (separate): d8bdf886135e6aa22b280705d4a4efc470f439e3
- QA proposal: 1524cc224504745e4991c8670257a8688c6ed011 (not part of #5 head)
## Requirement-test matrix
| ID | Acceptance evidence | Status |
|---|---|---|
| I1 | tests/test_cli.py plus synthetic sensitive marker absent from error output | Pending combined execution |
| I2 | tests/test_byte_limits.py, tests/test_import_limits.py and ceiling regression without large allocation | Pending contract and execution |
| I3 | tests workflow Windows/Linux and package smoke | Pending exact combined head |
| I4 | tests/test_capabilities.py | Pending combined execution |
| I5 | tests/test_extension_shell.py | Separate gate |
## ADR-I01
Pin revisions and isolate integration rather than merge PRs into main. Tradeoff: integration must be refreshed if inputs change. Do not change PR bases or publish artifacts externally.
## Implement / verify
Documentation only. Main and integration trees inspected by SHA; combined-validation and global-sdd both pointed to 70c27487c0c78ee53accc7e2854b002cce667309 before this update. Trees of five PR heads and local #8/#9 specs inspected. No combined code or test execution claimed. Existing PR #12 is the review venue; no duplicate PR.

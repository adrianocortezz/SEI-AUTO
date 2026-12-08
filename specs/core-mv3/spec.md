# SDD — Offline MV3 shell (proposal)
AI assistance: ChatGPT. MIT, independent implementation.
## Local constitution
No real SEI access, credentials, personal data, network requests or external publication. Least privilege, synthetic tests, explicit review before integration. Global constitution absent from main tree at inspection; reconcile before merge.
## Sources and licenses
Repository LICENSE (MIT, verified). Browser platform concepts: https://developer.chrome.com/docs/extensions/develop/concepts/manifest (reference only; external text not copied, license not independently checked). No third-party code or dependencies.
## Spec
R1: MV3 action popup, no permissions, host permissions, content scripts or background worker.
R2: Static accessible popup in pt-BR explicitly states offline prototype; no user input or external resources.
R3: Automated static checks reject unexpected manifest keys and verify popup file and semantic markup.
## Clarify
No real SEI 4/5 selectors or adapters yet; future contract must be approved separately. Popup isolation is browser-provided, not evidence of DOM/CSS coexistence on SEI pages.
## Plan
Add extension/manifest.json and extension/popup.html, independent of Python CLI. Add standard-library unittest under tests; existing CI should discover it.
## Tasks
- [x] Implement R1/R2.
- [x] Implement R3 and run tests.
- [x] Review CI for implementation commit.
- [ ] Reconcile global constitution before merge.
## ADR-001
Choose static popup over content injection to establish least-privilege baseline without assumptions about SEI hosts. No JS, CSS dependencies or network.
## Requirement-test matrix
R1 -> test_manifest_allowlist and test_manifest_duplicate_keys (root and nested action objects); R2 -> test_popup_semantics; R3 -> all three tests discovered by unittest, including synthetic rejection of duplicate attributes, self-closing tags, mismatched nesting and unmatched closing tags; the actual popup must have an empty parser stack and expected DOCTYPE.
## Verify
Implementation: extension/manifest.json, extension/popup.html and the static unittest file in PR #9. CI evidence for implementation head 8b1e77e1077ff907adab547e2f19bc0186ce762a: [Tests](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47596888978) completed successfully, including unittest discovery on Python 3.10–3.14 and installed-command package smoke test. [Package distribution](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47596888953) completed successfully. Individual test log lines not inspected. This evidence applies to the implementation head, not subsequent commits. No claim of browser compatibility, accessibility conformance or real SEI validation.

### Regression verification — 2026-12-07
Head `2e5a506ebd1d41e25361a3c125df7d94292ccb4a`: [Tests](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47816388065) and [Package distribution](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47816387908) both completed successfully. Static parser checks cover the R3 negative cases listed above. Workflow conclusions inspected; individual logs and browser behavior not verified. No adapter contract approval inferred. AI-assisted documentation, MIT.

### Regression verification — 2026-12-08
Head `4664a8e89a7455abef3283fdf156076b45242ffa`: [Tests](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/48089582741) and [Package distribution](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/48089582682) completed successfully. R1/R3 now include synthetic duplicate JSON keys at root and nested action levels; the manifest parser rejects ambiguity before allowlist checks. Source inspected and workflow conclusions verified; individual logs and browser behavior not verified. No adapter approval inferred. AI-assisted documentation, MIT.

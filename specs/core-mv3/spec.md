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
- [ ] Implement R1/R2.
- [ ] Implement R3 and run tests.
- [ ] Review CI and reconcile global constitution.
## ADR-001
Choose static popup over content injection to establish least-privilege baseline without assumptions about SEI hosts. No JS, CSS dependencies or network.
## Requirement-test matrix
R1 -> test_manifest_allowlist; R2 -> test_popup_semantics; R3 -> both tests discovered by unittest.
## Verify
Pending implementation and execution. No claim of browser compatibility or real SEI validation.

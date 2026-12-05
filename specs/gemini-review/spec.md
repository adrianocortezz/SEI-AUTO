# AI provider connectivity pilot

## Constitution and source inventory
MIT independent implementation, AI-assisted. No SEI access, personal/internal data, or copied implementation. Protocol references: https://ai.google.dev/api/models and https://docs.anthropic.com/en/api/models-list (API interface references only; no third-party code incorporated). Repository constitution remains to be reconciled before broader integration.

## Specify / Clarify
Operator requested validation of both configured secrets. Authentication only via model-list GET; no inference, no prompt, no automatic code review or writes. A successful response does not establish inference quota or billing.

## Plan / ADR
Replace the unexecuted Gemini generation pilot with a bounded authentication-only check. Permit push on this dedicated existing pilot branch only when the workflow file changes, to enable the requested validation without manual dispatch capability. Also permit manual dispatch on main. No checkout, third-party actions, redirects, retries, or write permissions. One request per provider, independent jobs, timeout and bounded response. Never log response bodies or secrets.

## Tasks
- [x] Specify and clarify authentication-only scope.
- [ ] Implement workflow.
- [ ] Verify actual CI and provider responses.
- [ ] Review and reconcile repository SDD before merging or enabling inference.

## Requirement-test matrix
- R1: scoped triggers and no write permissions — inspect YAML.
- R2: GET only, fixed HTTPS hosts, no redirects/retries — inspect script.
- R3: secret only in request header, sanitized status — inspect script/logs.
- R4: model-list response shape — actual successful provider job required.
- R5: no inference — inspect HTTP method and endpoints.

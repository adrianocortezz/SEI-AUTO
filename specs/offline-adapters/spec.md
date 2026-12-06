# Offline adapters / Adaptadores offline

Status: proposal only; no protocol compatibility claimed. AI-assisted original drafting under repository MIT license.

## Constitution / Constituição local
Synthetic data only; no SEI access, credentials, telemetry, external publication or network listeners. Reconcile with global constitution before implementation.
Somente dados sintéticos; sem acesso SEI, credenciais, telemetria, publicação ou servidor de rede. Conciliar constituição global antes de implementar.

## Sources and licenses / Fontes e licenças
Repository LICENSE (MIT), PR #8 at c4fd533a39cedc476508a3958504670c6ee405bf, specs/offline-api/spec.md and sei_auto/capabilities.py. No external code copied. No new dependencies proposed. MCP protocol and n8n workflow documentation and applicable licenses must be reviewed before selecting a transport; this proposal does not implement either protocol.

## Spec
R1: consume the approved offline capability descriptor without modifying it.
R2: expose only discovery metadata; no deadline mutation, file access or arbitrary command execution.
R3: propose separate transport boundaries: MCP local stdio and n8n manual synthetic JSON fixture, neither enabled by default.
R4: reject unsupported operations and malformed input with bounded, non-sensitive errors.
R5: document setup and limitations in Portuguese and English; no claim of compatibility until tested against selected protocol versions.

## Clarify / Esclarecimentos
MCP stdio is a candidate, not a commitment to a particular SDK. n8n fixture is not a community node or live integration. No shell execution node, HTTP endpoint or credentials. PR #8 must be approved and its contract stable before implementation. / MCP stdio é candidato; fixture n8n não é integração ativa. Aguardar aprovação do contrato #8.

## Plan / Plano
1. Reconcile global SDD and approved descriptor.
2. Review official protocol versions, sources and licenses; record exact versions and dependency decisions.
3. Define bounded request/response schemas and synthetic fixtures; implement pure validation separately from transport.
4. Test positive and negative cases, then verify packaging and compatibility in isolated environments.

## ADR-001
Prefer a pure adapter boundary and separate transport-specific layers over an HTTP server or shared SDK. Tradeoff: no remote invocation and compatibility remains unverified. / Preferir núcleo puro e transportes separados; sem invocação remota.

## Tasks
- [x] Draft independent local specification and proposed acceptance matrix.
- [ ] Reconcile global constitution and PR #8.
- [ ] Review protocol documentation and licenses.
- [ ] Implement and test approved schemas and adapters.
- [ ] Verify compatibility and packaging.

## Requirement-test matrix (planned, not executed)
| Requirement | Acceptance test |
| --- | --- |
| R1 | Compare synthetic descriptor before/after adapter call |
| R2 | Reject unknown operation; assert no filesystem/network calls |
| R3 | Verify default configuration starts no listener; manual fixture only |
| R4 | Reject malformed and oversized input; error excludes input payload |
| R5 | Review bilingual instructions and run version-specific compatibility tests |

## Verify / Verificação
Proposal inspected against PR #8 source and local SDD; no implementation, test execution or protocol conformance claimed. CI pending. / Proposta documental; sem execução de testes ou conformidade comprovada.

# Offline adapters / Adaptadores offline

Status: proposal only; no protocol compatibility claimed. AI-assisted original drafting under repository MIT license.

## Constitution / Constituição local
Synthetic data only; no SEI access, credentials, telemetry, external publication or network listeners. Reconcile with global constitution before implementation. Draft reconciliation against PR #12 head `70c27487c0c78ee53accc7e2854b002cce667309` is recorded below; maintainer approval remains pending.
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
- [x] Inspect proposed global constitution C1–C6 and PR #8 descriptor; record draft reconciliation.
- [ ] Obtain approval of global constitution and stable PR #8 contract before implementation.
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
Proposal inspected against PR #8 source and local SDD; no implementation, test execution or protocol conformance claimed. Historical regression CI: [Tests #86](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47650437675) at `346bf3be7b2df591d498de5d2cceee67311479e6`, as recorded in PR #11; not adapter conformance. CI for subsequent changes pending. / CI histórico de regressão registrado no PR #11; sem conformidade comprovada.

## Draft governance reconciliation / Conciliação preliminar (2026-12-06)
Reviewed PR #12 constitution at `70c27487c0c78ee53accc7e2854b002cce667309` and PR #8 descriptor at `c4fd533a39cedc476508a3958504670c6ee405bf`. C1: original MIT documentation, no external reuse. C2–C3: synthetic offline discovery only, no credentials or listeners; fixed errors must not echo input. C4: R1–R5 and acceptance matrix retained. C5: existing PR #11 only; exact-head CI evidence required. C6: no release or publication. G4: consume approved API only. No conflict identified at proposal level; approval is not implied.

Conciliação preliminar: C1–C6 e G4 compatíveis com a proposta; aprovação e revisão de protocolos/licenças ainda pendentes. Não iniciar implementação antes da aprovação do contrato. Testes sintéticos planejados: verificar os quatro campos do descritor v1 (`contract_version`, `mode`, `sei_access`, `external_publishing`), rejeitar operações desconhecidas e entradas acima de limite a definir, sem ecoar conteúdo. Sem execução de testes nesta alteração documental. Assistência de IA: ChatGPT.

## Proposed bounded acceptance criteria / Critérios de aceitação propostos
Independent of transport selection; subject to contract review. No runtime implementation in this change.
- R2/R4: accept only the discovery operation with no arguments; unknown operation, unexpected arguments, invalid UTF-8, invalid JSON and duplicate keys must fail closed. Transport-specific envelopes and error codes remain undecided.
- R4: candidate maximum inbound message size 4096 bytes, measured before decoding; test exactly 4096 and 4097 bytes using synthetic padding. Reject oversized input without retaining or echoing it. Limit nesting to 16 levels before recursive processing; test levels 16 and 17. These are proposed local limits, not protocol requirements.
- R1/R2: compare the exact four descriptor fields and types, verify fresh results, and assert no filesystem or network access during discovery. No real SEI fixtures.
- R3/R5: manual n8n fixture remains data-only; no executable nodes, imports into live instances or compatibility claims. MCP lifecycle and framing require separate version-specific review.

Proposta: limite de 4096 bytes antes da decodificação e profundidade de 16 níveis; testar os limites e o primeiro valor excedente. Rejeitar JSON inválido, chaves duplicadas, argumentos inesperados e operações desconhecidas, sem ecoar entrada. Fixture n8n somente dados. Limites sujeitos à revisão; não são exigências dos protocolos. Nenhum teste de adaptador executado. Assistência de IA: ChatGPT.

## Clarify R1/R4 — transport-independent test oracle / Oráculo de testes (2026-12-08)
Proposed acceptance refinements, not implementation approval. Reference: PR #8 head `c2a7a0fd98983397fbd10c40ef58c25b3891b396`, inspected capabilities.py; its Tests and Package distribution workflows succeeded. The descriptor contract remains a draft.
- R1: require exactly four keys, with exact types and values: contract_version integer 1 (not boolean true or float 1.0), mode string "offline", sei_access and external_publishing boolean false (not integer 0). Test missing/extra keys and each wrong-type substitution independently; equality alone is insufficient in Python. Mutate one returned mapping and verify the next is unchanged.
- R4: measure the candidate byte limit on the UTF-8 message body, excluding transport framing (framing rules remain undecided). For the future approved envelope, use trailing JSON whitespace to reach 4096/4097 bytes without adding arguments; separately test multibyte input. A message within the limit is not necessarily valid. Count the root container as depth 1, each nested array/object as one additional level, and scalar values as no additional level. Depth checks are parser-boundary tests, not evidence that deeply nested discovery arguments are allowed.
- R4: reject nonstandard JSON constants NaN, Infinity and -Infinity, including nested occurrences; reject duplicate keys at every object depth. Use synthetic sentinel strings to verify errors never echo rejected input. Exact error codes remain transport-specific.
- Independent task: prepare synthetic vectors and expected outcomes after envelope approval; no SDK, runtime code or live instance needed. Verify parser limits separately from discovery semantics. No adapter tests executed here.

Proposta bilíngue: exigir tipos exatos (inteiro 1, texto offline e dois booleanos false), rejeitar campos ausentes/extras e testar independência dos retornos. Medir bytes UTF-8 do corpo sem enquadramento; usar espaços JSON finais para testar 4096/4097 bytes após aprovação do envelope. Raiz conta como nível 1; contêineres aninhados somam um nível, escalares não. Rejeitar constantes JSON não padronizadas e duplicatas em qualquer profundidade; erros não devem reproduzir sentinelas sintéticas. Testar limites do parser separadamente da semântica de descoberta. Contratos e códigos de erro ainda sujeitos à aprovação. Nenhuma implementação ou teste de adaptador nesta revisão. Assistência de IA: ChatGPT.

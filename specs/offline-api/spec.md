# Offline API contract / Contrato de API offline

## Constitution / Constituição (local proposal / proposta local)
Independent MIT implementation; synthetic examples only; no credentials, network, SEI access, telemetry or external publishing. AI-assisted drafting and implementation must be disclosed. Repository-wide constitution is not yet present on main; reconcile before merge.
Implementação independente MIT; exemplos sintéticos; sem credenciais, rede, acesso ao SEI, telemetria ou publicação externa. Declarar assistência de IA. Conciliar com a constituição global antes do merge.

## Source and license inventory / Inventário
Base: main 2708cc0d86d785d2475ec532aedf9d6bd07134d9, LICENSE (MIT), pyproject.toml (Python >=3.10, no runtime dependencies), sei_auto/__init__.py. No external code copied. Python standard library only. PRs #4–#6 modify CLI/import/CI; #7 is provider authentication, not this contract.
Sem código externo copiado; somente biblioteca padrão. Não alterar CLI, importação ou workflows nesta especificação.

## Spec / Especificação
R1: expose a pure function returning a fresh JSON-compatible capability descriptor with contract version 1 and offline-only mode.
R2: explicitly declare SEI access and external publishing unsupported.
R3: no I/O or third-party runtime dependencies.
R4: provide bilingual usage and tests; no claim of MCP or n8n protocol compatibility until separately specified.
Expor descritor JSON independente, versão 1, modo offline, sem acesso ao SEI ou publicação. Sem E/S ou dependências externas. Documentar em dois idiomas.

## Clarify / Esclarecimentos
This is discovery metadata, not an HTTP server or a deadline calculation API. No user input accepted; no provider authentication. Future MCP/n8n adapters may consume the descriptor after their own contract review.
Metadados de descoberta, não servidor HTTP nem cálculo de prazos. Adaptadores futuros exigem especificação própria.

## Plan / Plano
Add sei_auto/capabilities.py and tests/test_capabilities.py; keep existing public CLI unchanged. Include module usage in this document. Run existing unittest discovery and package checks if available.

## ADR-001
Choose a pure Python function rather than a web framework: avoids network exposure, dependencies and premature transport coupling. Tradeoff: no remote invocation.
Função pura em vez de framework web: evita exposição de rede e acoplamento prematuro; não permite invocação remota.

## Tasks / Tarefas
- [x] Define scope, source inventory, requirements and ADR.
- [x] Implement descriptor and synthetic tests.
- [x] Verify test execution and packaging at the implementation commit.
- [x] Inspect proposed global constitution and reconcile local scope (review below).
- [ ] Obtain maintainer approval, audit build dependencies and verify combined integration before merge.

## Requirement-test matrix / Matriz requisito-teste
| Requirement | Evidence / Evidência |
| --- | --- |
| R1 | test_descriptor, test_fresh_result |
| R2 | test_descriptor |
| R3 | source inspection, dependency metadata |
| R4 | bilingual usage below, unittest discovery |

## Usage / Uso
`from sei_auto.capabilities import describe_capabilities`
`describe_capabilities()` returns metadata only / retorna somente metadados.

## Verify / Verificação
Verified on 2026-12-06 UTC at implementation head `abc435a349dad07adc591042c544ae1250d61038`: [Tests #61](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47543612385) and [Package distribution #18](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47543612387) both completed successfully. Source and test inspection confirms R1–R4; runtime dependencies are empty in pyproject.toml. No local test execution or individual CI job-log inspection claimed. Global constitution reconciliation, build dependency license audit and combined integration remain pending. CI for this documentation update is separate.

Verificado em 06/12/2026 UTC no commit de implementação acima: ambos os workflows concluídos com sucesso. Inspeção do código e testes confirma R1–R4; sem dependências de execução. Sem alegação de execução local ou inspeção individual dos logs. Conciliação global, auditoria de licença das dependências de build e integração conjunta pendentes. CI desta atualização documental é separado. Atualização assistida por ChatGPT.

## Latest head evidence / Evidência do head anterior à conciliação
On 2026-12-06, GitHub Actions returned success for both [Tests #69](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47604730318) and [Package distribution #20](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47604730276) for PR #8 head `c4fd533a39cedc476508a3958504670c6ee405bf`. This supersedes the older implementation-head evidence for that revision only; CI for this documentation commit is not yet verified. No individual logs inspected.

Draft constitution PR #12 (`70c27487c0c78ee53accc7e2854b002cce667309`, `.specify/memory/constitution.md`) inspected: C1–C3 match independent MIT, synthetic and offline scope; C4 matches R1–R4 and matrix; C5 requires exact-head CI and review; C6 prohibits release without approval. G2 combined integration remains pending; G4 requires approved API before adapters. No approval implied. Build metadata still permits `setuptools>=77`; actual resolved version and license remain unverified. No runtime change.

Em 06/12/2026, os dois workflows acima retornaram sucesso para o SHA indicado, não para esta alteração documental. Conciliação preliminar C1–C6/G2/G4 realizada; aprovação, auditoria de build e integração conjunta pendentes. Sem inspeção de logs individuais ou alteração de runtime. Assistência de IA: ChatGPT.

## Exact-head package evidence / Evidência de empacotamento (2026-12-08)
For head `ac61bf1ba4e29297d1a1af612c626b48c555ec81`, [Tests](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47698931461) and [Package distribution](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47698931480) returned success. [Package job log](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/47698931480/job/146238253081) confirms both wheel and sdist passed `twine check` and wheel installation used `--no-index --no-deps`. Build tooling observed includes build 1.6.1, twine 7.0.0 and packaging 26.4; their license and transitive dependency audit remains open. This is not a complete SBOM, combined integration evidence or protocol conformance. CI for this documentation revision remains pending.

Os dois workflows do SHA acima foram aprovados; os logs confirmam validação de wheel e sdist e instalação sem índice ou dependências. Auditoria de licenças, integração conjunta e aprovação do mantenedor permanecem pendentes. Não constitui SBOM completa nem conformidade de protocolo. Assistência de IA: ChatGPT.

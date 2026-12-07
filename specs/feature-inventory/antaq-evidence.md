# ANTAQ Pro — suplemento de inventário e reconciliação G1
2026-12-07 | MIT original | assistência de IA: ChatGPT.
## Constitution
C1–C6 da proposta global PR #12 (head 70c27487c0c78ee53accc7e2854b002cce667309) revisados: referência comportamental apenas, dados sintéticos, offline, rastreabilidade, revisão e acessibilidade. Não constitui aprovação.
## Fontes/licenças
S3 https://github.com/ANTAQGovBr/antaq-pro e S4 https://github.com/ANTAQGovBr/antaq-pro/blob/master/CHROME_EXEMPLO.md: documentação pública identificada na pesquisa de 2026-12-07; versão exata e licença própria não confirmadas. Nenhuma reutilização de código, texto ou ativos. S7 https://github.com/jonatasrs/sei: evidência anterior de LICENSE GPL-3.0; arquivo e revisão exata ainda pendentes de inspeção. S8 Firefox declara GPL-3.0-only para 6.0.2, conforme sei-plus-evidence.md.
## Spec / clarify
Inventário candidato derivado da pesquisa documental anterior; não implica aprovação ou paridade:
| Capacidade | Destino | Escopo |
|---|---|---|
| Histórico de processos | F02 | somente eventos fictícios locais |
| Hash de integridade | F05 | comparação de bytes sintéticos; não autentica autoria |
| Formatação e notas | F05 | representação local; sem editor real |
| Exportação CSV | F05 | avaliar reutilização do CLI; contrato próprio |
| Confidencialidade | F05 | não inferir permissões; sem dados reais |
| Serviços externos/lote | F07 | excluído |
## Plan / tasks
- [x] Reconciliar inventário local com proposta C1–C6: nenhum conflito documental identificado.
- [ ] Confirmar versão e licença ANTAQ e evidências específicas por capacidade.
- [ ] Aprovar A1–A4 conjuntamente antes de F01/F02/F04; contratos próprios para F03/F05.
## Implement
Somente suplemento documental; nenhum runtime.
## Verify
Árvores main, branch funcional e integração, PRs, branches, spec local, suplemento SEI++, constitution global e contrato A1–A4 lidos em 2026-12-07. Fontes externas acima são evidências de pesquisa anterior, não revalidadas nesta rodada. CI e testes funcionais não executados nesta etapa.
## Matriz requisito-teste (planejada)
F02: histórico fictício preserva ordem definida em contrato futuro. F05: bytes iguais/diferentes produzem comparação esperada; exportação não contém campos não autorizados; notas em texto sintético. F07: ausência de rede/escrita real. G1: revisão documental C1–C6.
## ADR
Manter capacidades ANTAQ no inventário compartilhado, sem criar clone nem módulo antes de contrato aprovado. Licença indeterminada impede reutilização; não impede pesquisa de comportamento público.

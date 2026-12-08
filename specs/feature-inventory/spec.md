# SDD — Inventário funcional independente (proposta)
Data: 2026-12-06. Assistência de IA: ChatGPT. Documento original MIT.
## Constitution local
Sem código de terceiros, credenciais, dados pessoais/internos, acesso real ao SEI ou publicação externa. Revisão antes de integração. Constitution global não encontrada na main 2708cc0; conciliar antes do merge.
## Fontes e licenças
- S1 https://github.com/SEI-Pro/sei-pro — README público declara AGPL-3.0. Referência funcional apenas.
- S2 https://github.com/SEI-Pro/sei-pro/blob/master/pages/HISTORICO.md — versão 2.9 (11/10/2026) informa paridade funcional entre Lab e canal estável Chrome/Edge; Lab é canal de testes. Não presumir paridade de versões posteriores.
- S3 https://github.com/ANTAQGovBr/antaq-pro — README público descreve favoritos, agrupamento, projetos e editor; licença própria ainda não confirmada.
- S4 https://github.com/ANTAQGovBr/antaq-pro/blob/master/CHROME_EXEMPLO.md — declara derivação white-label do SEI Pro. Não inferir licença do fork.
- S5 https://portal.sei.ufrj.br/institucional/plugins/ — pista de pesquisa SEI++; conteúdo e licença ainda não validados nesta rodada.
Nenhum código, interface, imagem ou texto extenso de terceiros incorporado.
## Spec
| ID | Capacidade proposta | Evidência | Prioridade |
|---|---|---|---|
| F01 | Pesquisa e filtro local | S1/S2 | P1 |
| F02 | Agrupamento e quadro por estado | S1/S3 | P1 |
| F03 | Prazos locais | S1/S2 | P1; reutilizar semântica do MVP após revisão |
| F04 | Favoritos locais | S3 | P1 |
| F05 | Índice de documentos e comparação local | S1/S3 | P2 |
| F06 | Projetos e demandas | S1/S2/S3 | P2 |
| F07 | Operações de escrita/lote | S1/S3 | Fora do incremento offline |
| F08 | Inventário específico SEI++ | S5 (não validada) | Pesquisa pendente |
## Clarify
Deduplicação significa uma capacidade compartilhada por requisito, não copiar implementação. Não há contrato de processo/DOM aprovado; PR #9 é shell offline, não adaptador. Não presumir identificadores reais ou permissões.
## Plan
Primeiro validar fontes faltantes; depois propor contratos à frente núcleo. Implementar funções puras com fixtures sintéticas, integrar UI somente após aprovação do contrato.
## Tasks
- [x] Mapear capacidades documentadas S1–S4 e deduplicar categorias.
- [ ] Confirmar identidade e licença SEI++ e licença ANTAQ.
- [ ] Conciliar constitution global e contrato núcleo.
- [ ] Implementar e testar F01–F04 em especificações próprias.
## Implement
Somente este inventário documental; nenhum código funcional novo.
## ADR-001
Usar um módulo por capacidade compartilhada, não um clone por extensão. Separar regras puras de adaptadores e interface. Evitar incorporar código AGPL ou de licença incerta. Reavaliar quando contratos forem aprovados.
## Matriz requisito-teste (planejada)
| ID | Aceitação sintética |
|---|---|
| F01 | Filtrar registros fictícios sem alterar entrada |
| F02 | Cada registro fictício aparece uma vez em grupo definido |
| F03 | Datas de fronteira reproduzem semântica aprovada |
| F04 | Adição repetida não duplica favorito |
| F05 | Comparação de textos fictícios sem rede |
| F06 | Associação local de itens fictícios |
| F07 | Nenhuma operação real |
| F08 | Fonte primária e licença registradas ou explicitamente desconhecidas |
## Verify
Revisão documental das fontes S1–S4 em 2026-12-06; S5 pendente. Nenhum teste funcional executado, CI a verificar após PR. Não constitui validação SEI 4/5.

## Clarify — revisão funcional do contrato A1–A4 (2026-12-06)
Referência: PR #9, adapter-contract.md blob 3083a20394083f05381ae5e2ffbce90b339066d3. A frente funcional considera a proposta suficiente para planejar F01/F02/F04, sem aprovar integração ou presumir compatibilidade real. IDs opacos e comparação exata; títulos texto puro; estados pending/active/closed/unknown; limites propostos 1000 registros, 64/256 unidades UTF-16. Duplicatas na entrada são erro do adaptador, enquanto favoritos repetidos devem ser idempotentes. F03/F05 permanecem fora deste contrato.
### Casos sintéticos propostos (não executados)
| Caso | Entrada fictícia | Resultado esperado |
|---|---|---|
| F01-T1 | Registros a: Alfa/active, b: Beta/unknown; filtro state=unknown | somente b, entrada intacta |
| F02-T1 | mesmos registros | grupos active:[a], unknown:[b], sem perda ou duplicação |
| F04-T1 | favoritos vazios; adicionar a duas vezes | conjunto contendo apenas a |
| F04-T2 | favoritos contendo a; remover a duas vezes | conjunto vazio |
| F02-T2 | lista vazia | nenhum registro nos quatro grupos |
### Tasks adicionais
- [x] Revisar suficiência funcional da proposta A1–A4 e distinguir deduplicação de favoritos da rejeição de IDs duplicados.
- [ ] Núcleo e orquestração confirmarem contrato e semântica dos filtros; depois implementar casos acima em módulo puro.
### Verify adicional
Revisão documental do blob indicado; casos são critérios planejados, não resultados de testes. Nenhum runtime alterado. Assistência de IA: ChatGPT.

# F03 — contrato local de prazos sintéticos (proposta)
2026-12-07 | MIT original | Assistência de IA: ChatGPT.
## Constitution
C1–C6 da proposta global #12, head 70c27487c0c78ee53accc7e2854b002cce667309. Sem relógio implícito, rede, DOM, dados reais ou cálculo de prazo legal.
## Fontes/licenças
Código próprio MIT em main: sei_auto/__main__.py (classify, parse_date, report) e tests/test_deadlines.py, inspecionados nesta rodada. Inventário local F03; nenhuma implementação externa reutilizada.
## Spec
F03.1: classificar vencimento informado e data de referência explícita, ambos datas civis ISO AAAA-MM-DD, sem hora ou fuso. F03.2: janela de alerta inteira não negativa, padrão 7 dias; resultado atrasado, vence_hoje, proximo ou em_dia conforme diferença em dias corridos. F03.3: entrada inválida rejeitada com código fixo sem eco; nenhuma alteração de entrada.
## Clarify
Não estender A1–A4: datas ficam em contrato separado. Não calcular feriados, suspensão, dias úteis ou vencimentos processuais. Sem data informada, não inferir vencimento. Limite superior da janela e representação de ausência aguardam revisão; não implementar integração antes disso.
## Plan / tasks
- [x] Inspecionar semântica e testes existentes do CLI.
- [ ] Núcleo/orquestração revisar contrato local e limites.
- [ ] Após aprovação, reutilizar semântica própria e executar testes de paridade sintética; decidir transporte separadamente.
## Implement
Especificação e três testes de regressão do CLI existente; sem alteração de runtime.
## Verify
Árvores main, funcional e integração, branches, PRs, constitution, A1–A4, inventário e arquivos CLI/testes lidos em 2026-12-07. Testes existentes inspecionados, não executados nesta rodada.
## Matriz requisito-teste
| ID | Entrada sintética (referência 2026-12-01, alerta 7 salvo indicação) | Esperado |
|---|---|---|
| F03-T1 | 2026-11-30 | atrasado |
| F03-T2 | 2026-12-01 | vence_hoje |
| F03-T3 | 2026-12-08 | proximo |
| F03-T4 | 2026-12-09 | em_dia |
| F03-T5 | 2026-12-02, alerta 0 | em_dia |
| F03-T6 | 2026-02-30 ou alerta -1 | rejeição fixa sem eco |
| F03-T7 | 2028-03-01, referência 2028-02-28 | proximo (2 dias) |
T1–T4: test_boundaries; T5: test_zero_warning; T6: test_classify_negative_warning (mensagem fixa) e test_bad_rows (rejeição de data inválida, sem verificar mensagem); T7: test_leap_year_boundary (limites de 1 e 2 dias). T6 permanece parcial quanto à ausência de eco na data inválida.

Evidência 2026-12-08: commit `782100ef86d339c4b13c15be38bd613a92e6c9bf`, [CI 48008534706](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/48008534706): cinco jobs unittest (Python 3.10–3.14) e package concluídos com sucesso. [CI 48008534707](https://github.com/adrianocortezz/SEI-AUTO/actions/runs/48008534707): conclusão success. Evidência de regressão do CLI, não de integração A1–A4. Registro assistido por IA.
## ADR-F03
Separar data civil informada de regras jurídicas e do adaptador de processos. Preserva semântica CLI e evita assumir calendário ou fuso do SEI. Revisão necessária antes de implementação.

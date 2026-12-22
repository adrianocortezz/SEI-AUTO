# Progressão 3–5 · MIT · assistência de IA Codex
Correção posterior ao desenvolvimento original. Base 296617f. Não retroagir datas ou substituir artefatos. Implementação própria, sem fontes externas. Apenas dados sintéticos. Cada número abaixo define requisito, etapa e critério de teste.
## 3.x · Do quadro ao relatório
- 3.1 baixar e validar o contrato agregado do painel. Sem IDs.
- 3.2 resumo Python com limites, totais e ausência de classificação.
- 3.3 leitor de relatório por stdin com rejeição de chaves duplicadas e limite de 4096 bytes.
- 3.4 ferramenta MCP para o mesmo relatório.
- 3.5 saída de texto em português para leitura humana.
- 3.6 saída CSV de indicadores em linha única.
- 3.7 percentuais com denominador explícito e ausência de registros tratada.
- 3.8 comparação de dois relatórios com variações assinadas.
- 3.9 limites de alerta configuráveis com código de saída distinto para automação.
- 4.0.1 integrar histórico 4.0 e verificar CLI instalada em ambiente limpo.
## 4.x · Da lista à agenda
- 4.1 busca por data exata e exclusão. 4.2 intervalo inclusivo. 4.3 atalhos para semana de referência. 4.4 resumo mensal. 4.5 seleção de mês e contagem por dia. 4.6 calendário navegável e filtro por dia. 4.7 próximo vencimento a partir da referência. 4.8 exportação de agenda agregada sem IDs. 4.9 navegação por teclado em datas com prazos.
- 5.0.1 integrar área independente da 5.0, preservar contratos e testar os dois pacotes MV3.
## Decisões e verificação
Versões minor cumulativas na primeira linha de ancestrais. Recuperar código interno já escrito nos commits 86c5974 e b8b1369 quando aplicável. Os patches de integração preservam a genealogia anterior. Node e unittest por etapa, distribuição verificada por versão e Chromium em perfis descartáveis nos marcos. Integração contínua por lote. Sem publicação de releases, mudanças na main, dados institucionais ou chamadas de IA.

3.1.0 · Export aggregate dashboard counts with shared JSON fixture · ℹ pass 30 Node · Ran 44 tests in 0.551s Python

3.2.0 · Validate and summarize classified and unclassified counts in Python · ℹ pass 30 Node · Ran 46 tests in 0.575s Python

3.3.0 · Read bounded JSON from stdin with duplicate-key rejection · ℹ pass 30 Node · Ran 47 tests in 0.607s Python

3.4.0 · Serve validated indicator summaries over MCP · ℹ pass 30 Node · Ran 48 tests in 0.578s Python

3.5.0 · Add Portuguese text report and explicit missing-data labels · ℹ pass 30 Node · Ran 49 tests in 0.642s Python

3.6.0 · Export spreadsheet-ready CSV with stable headers · ℹ pass 30 Node · Ran 50 tests in 0.698s Python

3.7.0 · Add coverage percentages with an explicit record denominator · ℹ pass 30 Node · Ran 51 tests in 0.779s Python

3.8.0 · Compare two dashboard snapshots with signed changes · ℹ pass 30 Node · Ran 52 tests in 0.732s Python

3.9.0 · Support alert thresholds and distinct exit codes for missing dates · ℹ pass 30 Node · Ran 53 tests in 0.940s Python

4.0.1 · Integrate original 4.0 and verify installed comparison CLI · ℹ pass 30 Node · Ran 53 tests in 0.951s Python

4.1.0 · Search and exclude exact deadlines · ℹ pass 31 Node · Ran 53 tests in 0.895s Python

4.2.0 · Filter inclusive date ranges with invalid interval rejection · ℹ pass 32 Node · Ran 53 tests in 0.914s Python

4.3.0 · Select reference week from Monday through Sunday · ℹ pass 33 Node · Ran 53 tests in 0.942s Python

4.4.0 · Show monthly workload across all result pages · ℹ pass 34 Node · Ran 53 tests in 0.876s Python

4.5.0 · Navigate populated months and inspect daily totals · ℹ pass 34 Node · Ran 53 tests in 0.822s Python

4.6.0 · Add clickable calendar grid and single-day selection · ℹ pass 34 Node · Ran 53 tests in 0.868s Python

4.7.0 · Jump to the first due date on or after the reference · ℹ pass 35 Node · Ran 53 tests in 0.867s Python

4.8.0 · Download date and count pairs without record identifiers · ℹ pass 36 Node · Ran 53 tests in 0.814s Python

4.9.0 · Navigate deadline buttons by keyboard with Home End and arrows · ℹ pass 36 Node · Ran 53 tests in 0.873s Python

5.0.1 · Chromium MV3 nos dois perfis e piloto RO simulado passaram. A validação inclui busca semanal, navegação por teclado, exportação de agenda e aba independente. Python 3.13 passou nos 53 testes. Nenhum teste no Windows do usuário ou no SEI real nesta etapa.

5.0.1 · Integrate original workspace with all incremental reports and calendar changes · ℹ pass 36 Node · Ran 53 tests in 0.766s Python

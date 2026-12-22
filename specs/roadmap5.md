# SEI-AUTO 2.2–5.0 · MIT · AI-assisted Codex
Fontes comportamentais F01–F06 do inventário e histórico S2. Implementação original sobre código MIT interno. Só dados sintéticos. Nada de operações institucionais, credenciais ou integrações remotas.
## Contratos e critérios
| ID | Marco | Aceitação local |
|---|---|---|
| K22 | 2.2 | Kanban com quatro estados por página, arraste interno e alternativa acessível. Preservar dados ao mover. |
| E23 | 2.3 | Modelos de texto com campos do registro, inserção no cursor, sem interpretar HTML. |
| P24 | 2.4 | Impressão de texto para PDF pelo navegador e comparação alinhada de linhas com limite de memória. |
| G25 | 2.5 | Recomendações determinísticas e preparação Gemini apenas com totais, nenhuma chamada de IA. |
| N26 | 2.6 | Plano n8n por categoria de prazo em JSON sem identificadores, sem execução externa. |
| A27 | 2.7 | Adaptadores sintéticos v4/v5 com projeto e prazo opcionais validados. |
| B28 | 2.8 | Alteração de estado em lote com confirmação e desfazer. |
| V29 | 2.9 | Preferências portáveis, importação validada sem dados de processos. |
| W30 | 3.0 | Novo formato de sessão com preferências e visões nomeadas. Ler v1, manter exportação compatível. |
| R40 | 4.0 | Relatório offline com contrato de indicadores compartilhado entre extensão, Python e ferramenta MCP local. |
| D50 | 5.0 | Área de trabalho em aba própria com agenda, navegação de prazos e transferência por arquivo entre sessões isoladas. |
## Decisões e matriz de testes
Versões principais correspondem a novos contratos de sessão, interoperabilidade e superfície de trabalho. Preservar o popup e os formatos anteriores. Sem ampliação de permissões. Verificar cabeçalhos e validação com Node/Python, interações com Chromium descartável, distribuir cada commit e verificar CI final. Manter pacotes locais, sem releases. Windows, IA externa e homologação real adiados.
2.2.0 · ℹ pass 22 Node · Ran 44 tests in 0.609s Python · Local Kanban
2.3.0 · ℹ pass 23 Node · Ran 44 tests in 0.534s Python · Modelos de texto / Text templates
2.4.0 · ℹ pass 24 Node · Ran 44 tests in 0.519s Python · Comparação e impressão / Compare and print
2.5.0 · ℹ pass 25 Node · Ran 44 tests in 0.615s Python · Orientação local / Local guidance
2.6.0 · ℹ pass 26 Node · Ran 44 tests in 0.581s Python · Alertas n8n / n8n alerts
2.7.0 · ℹ pass 27 Node · Ran 44 tests in 0.571s Python · Adaptadores sintéticos / Synthetic adapters
2.8.0 · ℹ pass 27 Node · Ran 44 tests in 0.582s Python · Lote reversível / Reversible batch
2.9.0 · ℹ pass 28 Node · Ran 44 tests in 0.619s Python · Preferências visuais / Display preferences
3.0.0 · ℹ pass 29 Node · Ran 44 tests in 0.641s Python · Sessão portátil / Portable session
4.0.0 · ℹ pass 30 Node · Ran 47 tests in 0.568s Python · Indicadores Python e MCP / Aggregate reports

## Evidência de regressão 5.0
Ambos os pacotes MV3 instalados em perfis descartáveis do Chromium. K22 arraste e seletor, E23 inserção literal, P24 mídia de impressão e alinhamento, G25 teste de exclusão de conteúdo, N26 download verificado, A27 equivalência das amostras, B28 cancelamento e reversão em mil itens, V29 lista fechada de campos, W30 restauração v2 e v1, R40 exemplo comum e rejeições MCP, D50 aba sem opener e filtro por dia. Sem teste do diálogo nativo de impressão em Windows ou instalação institucional.
5.0.0 · ℹ pass 31 Node · Ran 47 tests in 0.563s Python · Agenda mensal / Monthly calendar

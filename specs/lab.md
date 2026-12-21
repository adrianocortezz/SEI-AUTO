# Lab 1.4 · MIT · Codex AI-assisted
Fonte comportamental [histórico público 3.0–3.9.8](https://github.com/SEI-Pro/sei-pro/blob/master/pages/HISTORICO.md), última entrada 10/12/2026. O histórico mistura canais. Referências funcionais, sem reutilização de código ou ativos.

## Inventário e critérios de aceitação
- L1 (3.0, 3.5, 3.9.8) Agrupar por projeto ou vencimento antes da paginação. Preservar estado, filtros, contagem e limite de 50. Não inferir unidade ou data de envio ausentes.
- L2 (3.9.5) Pastas locais de documentos, busca, filtro hierárquico, criação e movimentação por caminho. Até quatro níveis. Sem gravação compartilhada.
- L3 (3.9.6) Editar título sintético sem alterar ID, estado ou demandas.
- L4 (3.6, 3.9.8) Atribuir projeto após prévia dos IDs filtrados de todas as páginas e confirmação. Cancelar sem efeitos.
- Pendentes 3.1–3.4: conectores do agente, proteção de downloads, estilos, links e criação em lote. 3.5–3.9: unidade de envio, documentos em lote, menus, árvore e capa completas. 3.9.1–3.9.8: imagens e mascaramento do agente, avisos de atribuição, blocos, sessão, editor, PDF, upload e navegação no SEI. Verificar separadamente permissões, contratos e dados de teste. Nenhuma equivalência integral presumida.

## Decisão e testes
Reutilizar dados efêmeros do popup, sem permissões novas. Uma importação válida descarta alterações. Node verifica L1/L2 com limites e colisões. Chromium verifica L1–L4 com dados sintéticos, cancelamento e texto literal.

## Segundo incremento
- L5 (3.0) Termos de quadro com id:, titulo:, projeto:, estado: e exclusão por sinal negativo. Testes Node por campo. Guardar até 10 visões temporárias com filtros e agrupamento, descartadas em importação bem-sucedida. Testar restauração no navegador.
- L6 (3.3) Tema automático, claro e escuro no popup. Verificar esquema calculado em Chromium.
- Continuam pendentes sincronização, backup do agente e anexos PDF (3.7), módulo institucional e formatação do editor (3.9.6–7).

## Registro local 1.4.0
L1–L6 implementados no escopo sintético. Passaram 44 testes Python por execução em dois interpretadores, 15 Node, popup HTTP no Chromium e piloto RO com APIs simuladas. Instalação gerenciada e sessão institucional não verificadas.

## 1.5.0 · Grade local (referência funcional 3.0)
- L7 Ordenar dentro de cada grupo por prazo, título ou ID, nos dois sentidos. Datas ausentes ficam no fim. Comparação numérica de IDs. Aplicar antes de recortar páginas. Node cobre limites, grupos mistos e preservação da entrada.
- L8 Densidade compacta opcional. Guardar ordenação e densidade nas visões temporárias. Restaurar padrões ao importar. Chromium cobre restauração e 1000 registros.
- L9 Recalcular resultados ao abrir prévia em lote após edição direta do projeto. Chromium deve excluir da prévia qualquer item que deixou de satisfazer o filtro.
Decisão: sem armazenamento, novas permissões ou rede. Implementação independente MIT com assistência de IA.

## Caminho até 2.0 · MIT · assistência de IA
Escopo sintético da grade, demandas e documentos. Fonte comportamental S2 do inventário, sem reutilização. Decisão ADR: arquivo explícito em vez de armazenamento automático. Sem novos privilégios. Formato próprio, sem interoperabilidade presumida com o Lab.
- L10 1.6 Busca prazo:<7d relativa à referência explícita, hoje incluso, vencidos excluídos. Node verifica fronteiras e Chromium filtra.
- L11 1.7 Renomear demanda preservando conclusão. Chromium verifica alteração e cancelamento.
- L12 1.8 Revisar texto indexado em diálogo, mantendo pasta e nome. Node e Chromium verificam rejeição de vazio e busca atualizada.
- L13 1.9 Exportar JSON sintético explícito com quadro inteiro, estrelas, prazos, projetos, demandas e índice, sem visões, rascunhos ou preferências. Node valida formato e Chromium verifica download.
- L14 2.0 Restaurar arquivo de até 24 MiB, validando formato fechado, limites, datas e duplicidade antes de substituir a sessão. Node testa entradas inválidas. Chromium testa ida e volta e preservação após falha.
Plano por versão: implementar, testar regressão, registrar commit, empacotar. Verificar CI da integração. Canais institucionais e credenciais fora do escopo.
L7–9 · 1.5.0 · Grid sorting, density and fresh batch selection · Node 16, Python 44, Chromium HTTP e piloto simulado OK. MIT, AI-assisted.
L10 · 1.6.0 · Relative deadline queries · Node 17, Python 44, Chromium HTTP e piloto simulado OK. MIT, AI-assisted.
L11 · 1.7.0 · Editable tasks preserving completion · Node 18, Python 44, Chromium HTTP e piloto simulado OK. MIT, AI-assisted.
L12 · 1.8.0 · Editable indexed document text · Node 19, Python 44, Chromium HTTP e piloto simulado OK. MIT, AI-assisted.
L13 · 1.9.0 · Explicit synthetic workspace export · Node 20, Python 44, Chromium HTTP e piloto simulado OK. MIT, AI-assisted.
L14 compatibilidade: JSON produzido pelo módulo extraído do ZIP 1.9 e restaurado no 2.0 preservou o conteúdo. Python 3.13 também passou nos 44 testes.
L14 · 2.0.0 · Validate and restore synthetic workspaces · Node 21, Python 44, Chromium HTTP e piloto simulado OK. MIT, AI-assisted.

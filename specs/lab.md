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

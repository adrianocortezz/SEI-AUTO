# 2.1.0 · Painel local · MIT · assistência de IA Codex
Origem: requisitos F02, F03, F04 e F06 do inventário, módulos internos MIT.
## Critérios
- D1 Resumir o quadro completo, incluindo páginas ocultas e todos os estados. Contar favoritos, registros com pendências e progresso das demandas separadamente. Sem demandas, exibir texto em vez de percentual.
- D2 Classificar atrasados, vencimentos na referência e próximos pelo alerta inclusivo. Sem referência válida ou alerta válido, desabilitar esses atalhos. Ausência de data continua consultável.
- D3 Atalhos substituem filtros e voltam à primeira página. Preservar agrupamento, ordem, referência e visões salvas. Atualizar após importações e alterações sem fechar o editor de demandas.
## Decisão e verificação
Calcular a partir dos registros locais antes da paginação. Reutilizar deadline e as coleções em memória, sem novos dados, permissões ou rede. Node cobre D1 e D2 com datas limite e população vazia. Chromium com dados sintéticos cobre D1–D3, inclusive mil registros e troca de filtros. Windows e SEI institucional ficam fora deste ciclo.
D1–D3 verificados na 2.1.0 com 22 testes Node, 44 Python, popups MV3 offline e RO instalados em perfis temporários e piloto simulado.

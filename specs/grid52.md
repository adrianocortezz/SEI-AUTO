# 5.2 · Grade local · MIT · assistência de IA Codex
Código próprio. Dados sintéticos. Sem alterar permissões ou o diagnóstico RO.
- G52-1 Editar um marcador por cartão na lista. Filtrar inclusive sem marcador e agrupar antes da paginação. Testar no Chromium e Node.
- G52-2 Preservar marcador e filtro em cópias e visões. Aceitar cópias antigas e rejeitar valores fora do catálogo. Testar no Node.
ADR · Usar catálogo fechado opcional para preservar arquivos anteriores. Aplicar filtro antes das operações em lote. Sem sincronização com marcadores institucionais.

Evidência local · G52-1 e G52-2 em tests/core.test.mjs e tests/browser_smoke.py. Grade com 51 registros e restauração de cópia. Chromium HTTP com edição e filtros. Para testar arrastar e soltar, centralizar as colunas antes do gesto. Piloto com API simulada. Sem homologação institucional.

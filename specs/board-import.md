# 1.3.0 · Prazos CSV no quadro · MIT · assistência de IA Codex
C1–C6. Somente dados sintéticos. Fontes internas em sei_auto/__main__.py, extension/core.mjs e specs/v1.2.md. Sem novas dependências, rede, acesso ao SEI ou permissões.
B1. A opção --quadro exige --hoje explícito e alerta inteiro 0–365. Saída JSON com schema "sei-auto.deadlines.v1", reference, warning e rows contendo somente id e due. Manter o relatório padrão inalterado. Erros fixos sem saída parcial.
B2. Perfil prazos-v1 separado de fixture-v4/v5. Validar 1–1000 linhas, identificador único de 1–64 unidades UTF-16, datas civis ISO e esquema fechado antes da substituição. Não aceitar propriedades de estado ou HTML ativo. Sem inferência do estado do processo. Limite local de 1 MiB. Recalcular classificação no navegador.
B3. Testar o fluxo CSV → Python → JSON → quadro com o exemplo sintético. Erro mantém quadro, filtros, projetos e datas. Testar limites e paridade nos dois ambientes.
ADR. Transportar a data de referência e a janela, evitando confiar em classificações pré-calculadas. O formato não inclui favoritos, projetos, demandas ou documentos. A importação bem-sucedida substitui a sessão do quadro.

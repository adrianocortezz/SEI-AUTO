# 5.4 · Árvore local · MIT · assistência de IA Codex
Implementação independente, dados sintéticos.
- T54-1 Vincular ou desvincular documento ao registro selecionado. Agrupar por registro e pasta com estado, prazo e marcador. Chromium.
- T54-2 Manter vínculos opcionais nas cópias, rejeitar referência inexistente, limpar na remoção. Node.
ADR · Usar ID do registro, independente de título e caminho. Renderizar somente texto, sob demanda, sem acesso ao SEI.
T54-1 verificado em tests/browser_smoke.py e T54-2 em tests/core.test.mjs com dados sintéticos.

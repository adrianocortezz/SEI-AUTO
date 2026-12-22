# 5.9 · Biblioteca local · MIT · assistência de IA Codex
L59-1 Exportar textos, nomes e caminhos sem IDs de vínculo. Conteúdo em texto aberto. Node.
L59-2 Incorporar arquivo sintético sem sobrescrever conflitos. Ignorar cópias iguais e preservar vínculos locais. Limites de 40 documentos e 2 MiB. Node e Chromium.
ADR · Transferência manual aditiva. Validar completamente uma cópia isolada, proteger contra mudança de sessão durante leitura. Sem sincronização em nuvem.
L59-1 e L59-2 passaram em tests/core.test.mjs e tests/browser_smoke.py. Exportação e reimportação verificadas em Chromium.

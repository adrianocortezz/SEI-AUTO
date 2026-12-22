# 5.3 · Avisos de atribuição · MIT · assistência de IA Codex
Implementação própria, somente listas sintéticas completas para o mesmo destinatário e unidade.
- A53-1 Primeira lista estabelece referência silenciosa. Comparar IDs únicos, ignorar ordem, avisar entradas e reatribuições. Node.
- A53-2 Rejeitar listas inválidas, duplicatas e excesso de tamanho preservando referência. Node e Chromium.
- A53-3 Exibir somente totais no popup com região acessível. Permitir limpar. Chromium.
ADR · Arquivo separado do quadro para comparar sem substituir a sessão. Referência efêmera. Sem rede, permissões extras, leitura automática ou notificação em segundo plano.
Evidência · tests/core.test.mjs A53 e tests/browser_smoke.py passaram com exemplos sintéticos, erro intermediário, repetição e limpeza. Piloto RO testado com API simulada.

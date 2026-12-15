# Piloto RO 1.1.1 · MIT · assistência de IA Codex
Decisão local separada da distribuição offline. A URL pública informada pelo usuário respondeu HTTP 200 com título SEI / RO. Nenhum login realizado. Nenhum código do site reutilizado.
RO1. Gerar variante opcional a partir do popup offline. Permissões temporárias activeTab e scripting, sem host_permissions, armazenamento, execução automática ou telemetria. Exceção local a I5 apenas para este piloto solicitado. O pacote 1.1.0 continua intacto.
RO2. Clique explícito. Aceitar apenas HTTPS no host exato, caminho /sei/controlador.php e uma única ação procedimento_controlar. Recusar SIP e demais páginas antes de injetar. Revalidar dentro do quadro principal e recusar formulários de senha.
RO3. Verificar somente presença das tabelas tblProcessosRecebidos e tblProcessosGerados, hipóteses sem homologação. Nunca retornar textos, parâmetros, contagens ou identificadores. Sem escrita ou requisições. Testes locais positivos e negativos com DOM fictício e API simulada.
RO4. Gerar ZIP com licença, conferir conteúdo, registrar limites. A instalação real e a validação de seletores dependem de navegador autorizado.

## Evidência
python pilot/build.py e unzip -t aprovados. python pilot/test_ro.py passou em Chromium com requisições interceptadas, API MV3 simulada, cinco URLs recusadas sem injeção, quatro combinações de tabelas e bloqueio de campo de senha. Regressão offline de 41 testes Python e cinco Node aprovada. Sem instalação efetiva ou sessão autenticada. O navegador compartilhado não oferece controle nesta conversa.

# CI de navegador · MIT · assistência de IA Codex
C1–C6. Fontes internas em tests/browser_smoke.py e pilot/test_ro.py. Playwright Python (Apache-2.0), dependência de teste. Chromium fornecido pelo Playwright, sem redistribuição.
CI1. Em runner Linux descartável do GitHub Actions, carregar a extensão offline e o piloto em perfis separados. Verificar chrome.runtime.id, manifesto e popup real por URL da extensão. Nunca substituir uma falha de carregamento por sucesso via HTTP.
CI2. Reutilizar o percurso com dados sintéticos e verificar presença do diagnóstico apenas no piloto. Rodar a simulação do SEI/RO separadamente. Nenhum login ou acesso ao SEI. Limitar o job a 10 minutos, sem segredos, escrita ou publicação.
CI3. Manter a validação local via loopback explicitamente distinta da instalação. Verificar os dois modos por logs. Uma página de popup aberta pela URL não comprova a concessão activeTab por clique na barra de ferramentas.
ADR. Usar Chromium de teste em ambiente próprio de CI. Nenhuma mudança de política ou permissões na VM gerenciada. Falha de CI precisa ser visível.

CI4. O runner ubuntu-latest migrou para 26.04 e o Playwright 1.58.0 recusou instalar Chromium (execução 50798224182). Fixar apenas o job browser em Ubuntu 24.04, mantendo a matriz Python em latest.

CI5. Na execução 50798387600, a CSP do MV3 bloqueou wait_for_function. Aguardar o botão habilitado e o texto de confirmação via asserções do Playwright. Preservar a CSP padrão.

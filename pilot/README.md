# SEI-AUTO · Piloto RO 5.9.1
MIT · assistência de IA Codex. Piloto opcional, sem homologação. Em navegador autorizado, extraia o ZIP, abra chrome://extensions, ative o modo de desenvolvedor e carregue a pasta sem compactação. Não altere políticas institucionais. Abra Controle de Processos em ambiente de testes do SEI/RO e clique na extensão e em **Verificar tabelas do SEI/RO**. O teste informa apenas a presença de duas tabelas no quadro principal. Uma ausência pode indicar outra versão, ação ou layout. Não compartilhe credenciais, URLs internas ou conteúdo de processos. Remova o piloto em chrome://extensions após testar.

Optional pilot. Load the extracted folder in developer mode only where permitted. On the RO test process control page click the extension and the table check button. activeTab and scripting enable a temporary, user-triggered check of two table selectors. No records are imported. The popup's other features use synthetic data. Remove the pilot after testing.

**Alt+Shift+S** abre o popup do piloto quando o atalho estiver disponível. O diagnóstico só começa após clicar em **Verificar tabelas do SEI/RO**. Em caso de conflito use o ícone da extensão.

**Alt+Shift+S** opens the pilot popup if the shortcut is available. Diagnostics start only after pressing the check button. Use the toolbar icon if the shortcut is already assigned.

**Contar linhas visíveis do SEI/RO** analisa somente a página atual após o clique. Conta uma vez cada linha com link visível no formato 0000.000001/2026-01 ou 00000.000001/2026-01. Repetições em linhas distintas contam separadamente. Linhas desconhecidas tornam a contagem daquela tabela indisponível. Somente totais ou avisos saem da página. Use dados sintéticos. Compatibilidade com SEI 4/5 ainda em validação.

**Contar linhas visíveis do SEI/RO** counts visible rows with supported process links on the current page only. Separate rows count separately. Unsupported rows prevent a total for that table. Only counts or status flags leave the page. Use synthetic fixtures only. Real SEI 4/5 compatibility remains unverified.

### 5.9.1 · Processos distintos / Distinct processes

Em **Contar linhas visíveis do SEI/RO**, repetições são as linhas além da primeira ocorrência do mesmo número em cada tabela. O total sem duplicidade soma os distintos de cada tabela e desconta os presentes em ambas. Por exemplo, A e A nos recebidos e A e B nos gerados dão dois processos distintos. A contagem cobre somente a página atual. Uma linha com números diferentes impede o cálculo daquela tabela. Os conjuntos de números são temporários e ficam no contexto isolado da aba.

Repeated rows count occurrences after the first within each table. The combined count subtracts shared numbers from the sum of distinct counts. Only the current page is included. Ambiguous rows prevent a total for their table. Temporary sets remain in the isolated tab context.

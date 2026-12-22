# Série progressiva / Incremental builds
MIT · assistência de IA Codex. Reconstrução posterior de etapas originalmente agrupadas. Veja specs/progressiva.md para a sequência e os testes.

## 3.1–4.0.1
No painel, baixe indicadores JSON. Forneça o arquivo por entrada padrão ao comando instalado sei-auto-report. Exemplo PowerShell com a amostra sintética

    Get-Content -Raw examples/indicators.json | sei-auto-report --formato texto --percentuais --limite 2

Formatos json, texto e csv. Percentuais usam todos os registros como denominador. Para comparar, envie um array JSON [anterior, atual] com --comparar. O limite da entrada inteira é 4096 bytes. O código de saída 2 significa erro, 3 indica atrasados mais vencimentos na referência em quantidade igual ou superior ao limite e 4 indica classificação indisponível quando o limite é solicitado. 0 indica sucesso sem alerta. A ferramenta MCP sei_indicators aceita um relatório por chamada, sem opções de CLI.

Pipe the panel JSON into sei-auto-report. Use --formato texto for Portuguese text, csv for spreadsheet export or json for structured output. --percentuais adds percentages of all records. --comparar accepts [previous,current] and computes current minus previous. --limite sets the overdue plus due threshold. Exit codes are 0 for success, 2 for invalid input, 3 for threshold reached and 4 for missing classification. Limit the entire input to 4096 bytes. No network connection is required.

## 4.1–5.0.1
Use data:2028-02-29 ou periodo:2028-02-28..2028-03-01 na busca. Os extremos são inclusivos. O botão de semana usa a segunda e o domingo da data indicada. A agenda considera todas as páginas, mesmo sob filtros. Use as setas laterais, Home e End entre dias com prazos no mês. A exportação de agenda contém apenas datas e quantidades. No popup, salve a sessão v2 antes de abrir uma nova aba.

Search by exact date or inclusive date range using the examples above. Weeks run Monday to Sunday. Calendar navigation and downloads cover all records regardless of filters. Arrow keys, Home and End move between populated days. The schedule export contains dates and totals only. Save a v2 session before opening an independent tab.

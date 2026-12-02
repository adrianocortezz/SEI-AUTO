# SEI-AUTO
Ferramentas independentes para engenheiros e agentes públicos. Sem vínculo oficial com o SEI.

## Controle de prazos (MVP)
Python 3.10+, sem dependências externas. Valida CSV UTF-8 com colunas id,vencimento (AAAA-MM-DD) e gera JSON com dias restantes e situação. Não calcula prazos legais, feriados ou suspensões.

    python -m sei_auto examples/prazos.csv --hoje 2026-12-01
    python -m unittest discover -s tests -v

Para CSV com ponto e vírgula (comum em planilhas brasileiras), use `--separador ";"`. O cabeçalho correspondente é `id;vencimento`. Arquivos UTF-8 com BOM também são aceitos.

Use --alerta para configurar a janela de alerta em dias corridos (padrão: 7). Dados fictícios ou pseudonimizados apenas; não publique dados pessoais, documentos internos ou credenciais. O programa funciona offline.

## English
Independent offline deadline tracker for public administration. It classifies user-provided dates, not statutory deadlines. Contributions: see CONTRIBUTING.md. License: MIT.

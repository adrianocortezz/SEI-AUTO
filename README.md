# SEI-AUTO
Ferramentas independentes para engenheiros e agentes públicos. Sem vínculo oficial com o SEI.

## Instalação local (versão em desenvolvimento)

Em um ambiente virtual Python 3.10+ e a partir da raiz do repositório:

    python -m pip install .
    sei-auto --help
    sei-auto examples/prazos.csv --hoje 2026-12-01

O pacote ainda não está publicado no PyPI. A instalação a partir do código pode baixar dependências de construção; a execução não necessita de rede nem de dependências externas.

## Controle de prazos (MVP)
Python 3.10+, sem dependências externas. Valida CSV UTF-8 com colunas id,vencimento (AAAA-MM-DD) e gera JSON com dias restantes e situação. Não calcula prazos legais, feriados ou suspensões.

    python -m sei_auto examples/prazos.csv --hoje 2026-12-01
    python -m unittest discover -s tests -v

Para CSV com ponto e vírgula (comum em planilhas brasileiras), use `--separador ";"`. O cabeçalho correspondente é `id;vencimento`. Arquivos UTF-8 com BOM também são aceitos.

Use --alerta para configurar a janela de alerta em dias corridos (padrão: 7). Dados fictícios ou pseudonimizados apenas; não publique dados pessoais, documentos internos ou credenciais. O programa funciona offline.

A importação aceita até 100.000 registros por padrão. Use `--max-registros 1000` para reduzir esse limite ou outro inteiro positivo para ajustá-lo. O limite conta registros CSV, não linhas físicas. Há também um limite independente de 10 MiB (10.485.760 bytes) por arquivo, incluindo BOM e quebras de linha. Use `--max-bytes 1048576` para configurar, por exemplo, 1 MiB. Ambos os limites devem ser inteiros positivos. Ao exceder qualquer limite, o programa retorna código 2 sem emitir relatório parcial. O limite de bytes não equivale a um limite total de memória do processo.

## English
Independent offline deadline tracker for public administration. It classifies user-provided dates, not statutory deadlines. Contributions: see CONTRIBUTING.md. License: MIT.

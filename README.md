# SEI-AUTO
Ferramentas independentes para engenheiros e agentes públicos. Sem vínculo oficial com o SEI.
Versão 5.9.1 · [Guia de indicadores e agenda / Reporting and calendar guide](docs/progressiva.md) · [Etapas / Milestones](specs/progressiva.md)
[5.1 · Contagem local de recebidos e gerados / Local grid counts](pilot/README.md)
## 5.9.1 · Conferência de duplicidades / Duplicate checks

O [piloto RO](pilot/README.md) conta linhas, números distintos e interseção entre recebidos e gerados na página atual. O total combinado exige duas tabelas válidas.

The RO pilot reports rows, distinct numbers and overlap on the current page. Both tables must be valid to report the combined total.

## 5.9 · Biblioteca local / Local library

Em Documentos, exporte a biblioteca e incorpore o JSON em outra sessão. Nomes, pastas e conteúdos ficam em texto aberto. Os vínculos ficam na origem. Arquivos iguais são ignorados e conflitos cancelam a operação.

Export the library and import it into another session. The file contains plaintext names, paths and contents without record associations. Identical entries are skipped and conflicts cancel the operation.

## 5.8 · Marcadores em lote / Bulk markers

Filtre a grade e confira a prévia antes de confirmar. Uma edição individual ou importação descarta o desfazer de marcadores.

Review all filtered rows before confirming. Individual marker edits and imports clear the marker undo history.

## 5.7 · Dossiê local / Document packet

Em Documentos, confira o dossiê do registro selecionado e escolha Salvar como PDF no diálogo de impressão. Todos os textos vinculados entram, inclusive os ocultos por filtros.

Review the selected record’s packet and choose Save as PDF in the print dialog. All linked texts are included regardless of filters.

## 5.6 · Campos dinâmicos / Dynamic fields

Em Documentos, escolha o registro e abra Modelo com campos dinâmicos. Prévia substitui Revisão. Inserir usa o cursor do rascunho. O modelo é descartado ao importar ou fechar.

Select a record and open the dynamic template in Documents. Preview replaces the revision field. Insert uses the draft cursor. Importing or closing clears the template.

## 5.5 · Referências locais / Local references

Em Documentos, gere e copie a referência. Cole no mesmo campo e escolha Localizar registro na mesma base sintética. Na busca, combine marcador:urgente com -titulo:minuta.

In Documents, generate and copy the reference. Paste it in the same field to locate the record in the same synthetic dataset. References are local and contain the ID.

## 5.4 · Árvore local / Local tree

Em Documentos, escolha um registro e vincule um documento indexado. Abra o documento na árvore para preencher o campo Original do comparador. As cópias preservam vínculos.

Select a record and link an indexed document. Open it in the tree to load the original comparison field. Backups retain links.

## 5.3 · Avisos locais / Local alerts

Em **Avisos de atribuição local**, leia examples/atribuicoes1.json e depois examples/atribuicoes2.json na mesma tela. A segunda leitura indica uma nova atribuição. Cada lista válida substitui a referência. Use listas completas do mesmo destinatário e unidade. Limpe a referência antes de mudar de contexto. Sem monitoramento automático do SEI.

Open **Avisos de atribuição local** and load the two sample files in order. Each valid snapshot replaces the baseline. Compare complete lists for the same recipient and unit. Clear before switching contexts. No background monitoring.

## 5.2 · Marcadores locais / Local markers

Na lista, escolha Urgente, Revisar ou Aguardar retorno por cartão. Filtre por Marcador local ou agrupe por Marcador. O filtro vale para todas as páginas e ações em lote. Para manter as visões e os marcadores, salve uma cópia v2. Sem sincronização com o SEI.

Choose one marker per list card. Filter or group by marker across pages, including bulk actions. Save a v2 backup to keep views and markers. No SEI synchronization.


## 5.0 · Área de trabalho / Workspace

Em **Abrir em nova aba**, o Chrome inicia uma sessão isolada com exemplos. Salve a cópia v2 antes de sair do popup. Na aba, escolha **Arquivos JSON locais**, perfil workspace-v2 e importe a cópia. Para experimentar a agenda, use prazos-v1 e examples/quadro.json. Os botões percorrem meses com prazos. Escolher um dia substitui os filtros por uma busca exata. O Kanban só altera estados locais. O diagnóstico opcional RO fica no popup. Não há sincronização, envio a modelos ou gravação no SEI.

**Abrir em nova aba** opens an independent example session. Save a v2 backup before leaving the popup and restore it in the new tab via workspace-v2. Try prazos-v1 with examples/quadro.json. The calendar skips empty months. Selecting a day replaces filters with an exact due-date search. The RO diagnostic is popup-only. Local synthetic data only, with no sync, model calls or writes to SEI.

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

Use --alerta para configurar a janela de alerta em dias corridos (padrão: 7). Apenas dados sintéticos; não publique dados pessoais, documentos internos ou credenciais. O programa funciona offline.

A importação aceita até 100.000 registros por padrão. Use `--max-registros 1000` para reduzir esse limite ou outro inteiro positivo para ajustá-lo. O limite conta registros CSV, não linhas físicas. Há também um limite independente de 10 MiB (10.485.760 bytes) por arquivo, incluindo BOM e quebras de linha. Use `--max-bytes 1048576` para configurar, por exemplo, 1 MiB. Ambos os limites devem ser inteiros positivos e só podem ser reduzidos. Ao exceder qualquer limite, o programa retorna código 2 sem emitir relatório parcial. O limite de bytes não equivale a um limite total de memória do processo.

## English
Independent offline deadline tracker for public administration. It classifies user-provided dates, not statutory deadlines. Contributions: see CONTRIBUTING.md. License: MIT.

## Instalação offline / Offline installation · MIT · assistência de IA / AI assistance (Codex)

Use somente dados sintéticos. Descompacte a distribuição e abra o terminal nessa pasta. Em ambiente virtual Python 3.10+ ativo, execute os comandos abaixo. Para o popup, extraia extension.zip em pasta própria e selecione **Carregar sem compactação** em chrome://extensions com modo de desenvolvedor. Em uma organização gerenciada, respeite a política local. Abra SEI-AUTO, selecione fixture-v4 ou fixture-v5 e importe o exemplo correspondente. A importação substitui o quadro e limpa favoritos e projetos. Fechar o popup apaga a sessão. Prazos usam dias corridos e referência explícita. A extensão não lê páginas do SEI.

Use synthetic data only. Unzip the distribution and open a terminal there with a Python 3.10+ virtual environment activated. Run the commands below. Extract extension.zip separately and choose **Load unpacked** in chrome://extensions developer mode where permitted. Select the matching fixture profile and import the JSON example. Search by title, ID or project, toggle stars, compare text by line or check deadlines against an explicit reference date. Import resets the board. Closing the popup clears all state. These are synthetic profiles without live SEI access.

    python -m pip install --no-index --no-deps sei_auto-5.9.1-py3-none-any.whl
    sei-auto examples/prazos.csv --hoje 2026-12-01
    sei-auto-export n8n
    sei-auto-export gemini

CSV UTF-8 id,vencimento · YYYY-MM-DD · 10 MiB / 100000 records maximum. JSON ≤1 MiB / 1000 items. See specs/core-mv3/adapter-contract.md in source.

**PT** Configure o cliente MCP local com o caminho absoluto de sei-auto-mcp no ambiente virtual, transporte stdio, sem argumentos. Versão 2025-06-18, ferramenta sei_capabilities sem argumentos. Não envie segredos, inclusive em IDs JSON-RPC que retornam na resposta. n8n gera itens JSON para teste manual, Gemini gera o corpo generateContent sem enviá-lo. Nenhuma chave necessária. API Python disponível abaixo.

**EN** Point a local MCP client to the absolute virtual environment path of sei-auto-mcp with no arguments over stdio. Use protocol 2025-06-18 and call sei_capabilities with no arguments. Use synthetic request IDs, which are returned to the caller. n8n output is manual test data. Gemini output is an unsent generateContent body. No keys required. Python API example follows.

    from sei_auto.capabilities import describe_capabilities
    from sei_auto.integrations import n8n_items, gemini_request
    print(describe_capabilities(), n8n_items(), gemini_request())

Desinstalar / Uninstall — python -m pip uninstall sei-auto · Remover / Remove in chrome://extensions.

### 1.1.0 · Documentos e demandas / Documents and tasks

Abra **Documentos e comparação por linha**. Indexe até 40 textos fictícios (8192 unidades UTF-16 cada), busque por nome ou conteúdo e escolha **Original** e **Revisão**. Remover do índice preserva cópias já carregadas. Em **Demandas em aberto**, adicione até 20 tarefas por registro. Marque a caixa para concluir e desmarque para reabrir. Uma importação válida também limpa demandas, índice e comparador.

Open **Documentos e comparação por linha** to index up to 40 synthetic texts (8192 UTF-16 units each). Search by name or content and select **Original** and **Revisão**. Removing an entry leaves copies in the comparison fields. Expand **Demandas em aberto** to add up to 20 tasks per record. Check to complete or uncheck to reopen. Successful imports reset tasks, index and comparison fields.

Para gerar a distribuição em um checkout limpo / To build from a clean checkout with Git, Python 3.10+, pip, setuptools ≥77, wheel and Node 22+ run `python scripts/distribute.py`. O script usa apenas arquivos versionados e ferramentas locais. The script verifies installation from the extracted ZIP without a package registry.

### 1.2.0 · Prazos do quadro / Board deadlines

Escolha **Referência do quadro** e uma janela de alerta de 0 a 365 dias. Informe o vencimento em cada registro e clique em **Salvar prazo**. Para excluir apenas o prazo desse registro, clique em **Remover**. Confirme antes de filtrar ou mudar de página. O quadro agrupa por estado e ordena por vencimento, com 50 registros por página. O seletor de prazos mostra totais após os demais filtros. Sem referência válida, registros datados ficam sem classificação. Importar outro quadro ou fechar a sessão descarta os prazos. A consulta avulsa continua com alerta de sete dias.

Set the board reference date and a 0–365 day warning window. Choose a due date on each record and click **Salvar prazo** before filtering or changing pages. Choose **Remover** to clear that record’s deadline. Records are grouped by state, sorted by due date and paginated in groups of 50. Counts reflect the other filters. Dated records remain unclassified until a valid reference is entered. Closing the session or importing a new board clears deadlines. Standalone checks still use seven days.

A versão offline não exige permissões de navegador. O piloto RO é separado e experimental. The optional RO pilot is packaged separately and tested against synthetic pages only.

### 1.2.2 · Busca / Search
Use até 128 caracteres. Por exemplo, **saude licitacao** encontra o título “Licitação” no projeto “Saúde”. Os termos podem aparecer em qualquer ordem no mesmo registro ou documento. A busca preserva a grafia original.

Search up to 128 UTF-16 units across title, project and ID or across document name and content. All words must occur in the same entry, in any order. Portuguese accents and case are ignored during matching.

### 1.3.0 · Importar prazos do CSV / Import CSV deadlines

    sei-auto examples/prazos.csv --quadro --hoje 2026-12-01 --alerta 7 > quadro.json

Em **Arquivos JSON locais**, escolha **prazos-v1** e abra o JSON gerado em UTF-8 ou o exemplo `examples/quadro.json`. Use um arquivo novo para a saída. O redirecionamento do shell substitui o conteúdo existente. Referência obrigatória, alerta de 0 a 365 dias, 1 a 1000 registros e IDs de até 64 unidades UTF-16. O quadro recalcula os prazos e usa “Sem estado” para o processo. Uma importação válida limpa o quadro anterior e seus documentos. Use apenas dados sintéticos.

Select **prazos-v1** under **Arquivos JSON locais** and choose the UTF-8 JSON output or the included example. Redirect to a new file to avoid overwriting existing data. Use an explicit reference, 0–365 warning days, 1–1000 synthetic rows and IDs of at most 64 UTF-16 units. The board recalculates deadlines and leaves the process state unknown. Successful imports reset the board and document index.

### Testes de navegador / Browser tests

O job **browser** usa Chromium de teste e dois perfis descartáveis. Execute os comandos abaixo em Linux autorizado para extensões de desenvolvimento. O teste valida os popups por URL de extensão. O diagnóstico RO usa páginas interceptadas e dados fictícios. O clique na barra de ferramentas e o acesso autenticado ao SEI permanecem fora da cobertura.

The **browser** job loads both unpacked extensions in separate temporary Chromium profiles. Run on a Linux test host where extension loading is permitted. The RO simulation intercepts requests and uses synthetic pages. Toolbar activation and authenticated access are outside this test.

    python -m pip install playwright==1.58.0
    python -m playwright install chromium --no-shell
    python pilot/build.py
    python tests/browser_smoke.py --mv3
    CI=true python pilot/test_ro.py

Sem a opção --mv3, o teste usa HTTP local e o Chromium do sistema. Without --mv3 the test uses loopback HTTP and the system Chromium.

## 1.4.0 · Quadro e documentos / Board and documents
Com assistência de IA, implementação independente MIT. [Escopo e fontes](specs/lab.md).
Use apenas dados sintéticos. Combine `projeto:obras -titulo:minuta`, agrupe por vencimento e salve até dez visões de filtros e agrupamento. Editar título preserva o ID. A atribuição de projeto substitui o projeto de **todos os resultados filtrados**, inclusive em outras páginas. Revise os IDs antes de confirmar. Para criar subpastas, informe `Atas/Anual` ao indexar ou mover. Pastas vazias desaparecem. O tema acompanha o sistema ou pode ser escolhido. Fechar o popup ou importar outro quadro com sucesso descarta documentos, edições e visões.

Independent AI-assisted MIT implementation. Use synthetic data only. Combine field searches and exclusions, group by due date or project and save up to ten filter views. Renaming keeps the ID. Review the list before applying a project to **every matching record across pages**. Use a path such as `Minutes/Annual` to file or move a document. Empty folders disappear. Choose system, light or dark theme. Closing the popup or successfully importing a board discards edits, documents and views.

## 1.5–1.9 · MIT · Codex AI-assisted
Em **Arquivos JSON locais**, baixe uma cópia explícita de todos os dados sintéticos confirmados, mesmo os ocultos pelos filtros. O arquivo fica em texto aberto. Exclui visões, preferências, comparador e rascunhos. A restauração é destinada à 2.0. Use a ordenação e o modo compacto (1.5), consulte `prazo:<7d` com referência (1.6), renomeie demandas (1.7) e edite textos no índice (1.8).

Use **Arquivos JSON locais** to download an unencrypted copy of committed synthetic data across all pages in 1.9. Views, preferences, comparison buffers and drafts are excluded. Restore targets 2.0. Earlier steps add sorting and compact mode, relative deadline searches, task renaming and indexed text editing.

## 2.0.0 · Restauração local / Local restore
Na extensão, abra **Arquivos JSON locais**, selecione **workspace-v1**, escolha a cópia JSON da 1.9 ou 2.0 e clique em **Importar**. A sessão atual será substituída. Salve uma cópia antes se desejar mantê-la. Limites de 24 MiB, 1000 registros, 20 demandas por registro e 40 documentos de até 8192 unidades UTF-16. O arquivo contém texto aberto. Use somente dados sintéticos. As permissões continuam iguais e não há sincronização automática.

In **Arquivos JSON locais**, select **workspace-v1**, choose a 1.9 or 2.0 JSON backup and click **Importar**. Save the current session first if needed. Import replaces it after validation. Limits are 24 MiB, 1000 rows, 20 tasks per row and 40 documents of up to 8192 UTF-16 units each. Synthetic plaintext only. No automatic synchronization or additional permissions.

## 2.1 · Painel do quadro completo / Board overview
Abra o painel para ver totais de todas as páginas, incluindo registros concluídos. Os botões substituem os filtros e preservam a ordenação e o agrupamento. “Com demandas abertas” conta registros. O progresso conta demandas individuais. Escolha uma data de referência e um alerta válido para liberar os indicadores de prazo.

The overview covers all pages and states. Shortcuts replace filters while preserving grouping and order. Pending counts records with open tasks. Progress counts individual tasks. Deadline shortcuts require a reference date and a valid warning window.

### 2.2.0 · Local Kanban
Escolha Kanban local em Agrupar por. Arraste cartões ou use o seletor de estado. / Drag cards or use the state selector. Changes affect the local session only.

### 2.3.0 · Modelos de texto / Text templates
Em Documentos, escolha o registro e insira o modelo na seleção ou no cursor. / Insert a summary, checklist or routing note into the draft at the cursor.

### 2.4.0 · Comparação e impressão / Compare and print
O botão de impressão envia só o rascunho para o diálogo do navegador. Escolha Salvar como PDF. / Print the draft only. Large comparisons fall back to positional matching.

### 2.5.0 · Orientação local / Local guidance
O painel sugere prioridades por regras fixas. A prévia Gemini contém apenas contagens. / Rule-based guidance and an aggregate Gemini request preview. No model is called.

### 2.6.0 · Alertas n8n / n8n alerts
Baixe os itens agrupados por categoria no painel. Registros em dia ficam fora. / Download grouped alert items for n8n. This is an item array, not a deployed workflow.

### 2.7.0 · Adaptadores sintéticos / Synthetic adapters
Veja examples/board-v4.json e board-v5.json. V4 aceita projeto e vencimento DD/MM/AAAA. V5 accepts project and due YYYY-MM-DD. These are synthetic schemas only.

### 2.8.0 · Lote reversível / Reversible batch
A prévia lista todos os resultados. Desfaça o último lote antes de outra mudança de estado ou importação. / Preview all filtered records. Undo is available until the next state change or import.

### 2.9.0 · Preferências visuais / Display preferences
Arquivos JSON locais permite transportar tema, densidade, ordem e agrupamento sem registros. / Export or apply only display preferences, up to 4 KiB.

### 3.0.0 · Sessão portátil / Portable session
A cópia workspace-v2 reúne quadro, documentos, preferências e até dez visões com suas buscas. Arquivo em texto aberto. A v1 continua disponível. / Use workspace-v2 to restore saved filter views and display settings alongside the board. Both formats contain plaintext synthetic data.

### 4.0.0 · Indicadores Python e MCP / Aggregate reports
Baixe indicadores no painel. No PowerShell, execute `Get-Content -Raw examples/indicators.json | sei-auto-report`. O MCP aceita o mesmo objeto em sei_indicators. / Pipe the panel JSON to sei-auto-report or pass it as arguments to sei_indicators. Maximum 4096 bytes for CLI input or the complete MCP message. Null means unclassified.

### 5.0.0 · Agenda mensal / Monthly calendar
Os meses e contagens cobrem o quadro completo. Use Limpar filtros após escolher um dia. / The calendar covers the whole board. Clear filters to leave the selected date.

# F08 — Evidência SEI++
2026-12-07. Documento original MIT, assistido por ChatGPT.

## Fontes e licença
- S5: https://portal.sei.ufrj.br/institucional/plugins/ — confirma filtros e indicação de blocos de assinatura.
- S6: https://jonatasrs.github.io/sei/ — página oficial: prazos, busca, cores, blocos de assinatura e cópia de identificadores.
- S7: https://github.com/jonatasrs/sei — identidade do projeto e presença de LICENSE; conteúdo do arquivo não inspecionado.
- S8: https://addons.mozilla.org/pt-BR/firefox/addon/sei/ — versão 6.0.2, licença declarada GPL-3.0-only. Não extrapolar para todas as revisões.
- S9: https://www.portalsei.ufscar.br/duvidas-frequentes/organizacao/sei-como-utilizar-a-extensao-no-navegador — corrobora prazos, ordenação, filtros e anotações.

## Constitution / ADR
Aplicam-se as restrições do spec.md. Referência comportamental somente, sem copiar código GPL, textos ou interface. Não instalar extensões nem acessar SEI.

## Spec / clarify / deduplicação
| Capacidade | Destino | Limite |
|---|---|---|
| Busca e ordenação | F01 | contrato de campos aprovado |
| Prazo e idade do item | F03 | distinguir vencimento de tempo decorrido |
| Destaque visual por categoria | F02 | acessibilidade, sem depender só de cor |
| Indicador de assinatura | novo F09 candidato | somente estado sintético; sem assinar |
| Anotação e cópia de identificador | F05 candidato | somente conteúdo fictício |

## Plan / tasks
- [x] Validar identidade, página oficial e licença declarada na distribuição Firefox.
- [ ] Confirmar LICENSE no repositório e versão correspondente.
- [ ] Aprovar contrato de datas e estado de assinatura antes de implementar.

## Matriz requisito-teste (planejada)
F03: data de referência fixa, prazo anterior/igual/posterior; idade separada. F09: estados fictícios pendente/concluído/desconhecido; nenhuma escrita. F08: URLs e declaração de licença verificáveis.

## Implement / verify
Incremento documental: fontes S5–S9 consultadas em 2026-12-07. Nenhum código ou teste funcional executado. CI do commit a verificar. Licença ANTAQ ainda indeterminada. Este suplemento atualiza a pendência F08 do spec.md sem alterar o contrato do núcleo.

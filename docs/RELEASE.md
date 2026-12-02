# Publicação / Release

## Preparação
O pacote não está publicado no PyPI. Confirme a disponibilidade do nome `sei-auto` e a titularidade antes de configurar o primeiro envio. Não solicite senhas nem tokens. A publicação é opcional e manual, não ocorre no push nem no merge.

1. No GitHub, configure o environment `pypi`, restrito à branch `main`; exija aprovação de mantenedor quando disponível.
2. Na conta PyPI, configure um Pending Trusted Publisher (ou Trusted Publisher para projeto existente sob seu controle): nome do projeto `sei-auto`, proprietário GitHub `adrianocortezz`, repositório `SEI-AUTO`, workflow `publish-pypi.yml`, environment `pypi`.
3. Após revisão e integração, execute o workflow Package distribution na main com publish=false. Confira os testes, os metadados e os arquivos wheel/sdist produzidos.
4. Somente após confirmar o nome, licença, versão, acesso e artefatos, execute manualmente com publish=true. O job de publicação usa OIDC, sem token de API persistente. Verifique a página do pacote antes de anunciar.
5. Atualize o README e prepare as notas de release com limitações e evidências de teste. Não reutilize a mesma versão em um segundo upload.

Documentação oficial:
- https://docs.pypi.org/trusted-publishers/creating-a-project-through-oidc/
- https://packaging.python.org/en/latest/guides/publishing-package-distribution-releases-using-github-actions-ci-cd-workflows/

O software classifica datas informadas pelo usuário; não calcula prazos legais nem acessa o SEI. Use apenas dados sintéticos em demonstrações públicas. Não publique para gerar métricas artificiais.

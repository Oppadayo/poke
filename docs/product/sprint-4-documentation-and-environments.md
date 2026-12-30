# Sprint 4: Documentação e ambientes

Implementada em 2026-12-29.

**Objetivo:** centralizar documentação técnica e informações dos ambientes.

## Entregas

- **Documentação:** documentos escritos no Poke ou importados dos repositórios, organizados por projeto e componente, com Markdown seguro, tabelas e diagramas Mermaid.
- **Ambientes:** desenvolvimento, homologação e produção de cada componente, com endereço, endereço de verificação, hospedagem e descrição.
- **Verificações:** manuais, de um ambiente ou de todos, com limite de 5 segundos, proteção contra SSRF e histórico.
- **Integração:** ambientes e documentos na página do projeto; situação dos ambientes na visão geral.
- **Pesquisa global:** em projetos, componentes, repositórios, documentos e ambientes.

## Definições

- O texto importado só muda no repositório. MDX não é aceito ([ADR 0006](../adr/0006-documentation-and-health-checks.md)).
- Projeto com documentos e componente com ambientes não podem ser excluídos, seguindo a regra da Sprint 2.
- Não há verificação automática. A interface mostra quando foi a última.
- A lista de módulos saiu da visão geral, porque todos já estão no menu.

## Critérios de aceite

- Documentação renderizada corretamente.
- Ambientes associados aos componentes.
- Health checks seguros e com timeout.
- Situação e falhas apresentadas de forma clara.
- Pesquisa retornando informações relevantes.

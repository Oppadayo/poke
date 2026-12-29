# Sprint 2: Software Catalog

Escopo detalhado, registrado em 2026-12-29. A execução depende da aprovação da Sprint 1.

**Objetivo:** cadastrar, organizar, consultar e gerenciar projetos e seus componentes. O cadastro é manual; a integração com o GitHub fica para a Sprint 3.

## Modelo proposto

| Project              | Tipo            |
| -------------------- | --------------- |
| id                   | String (UUID)   |
| name                 | String          |
| slug                 | String, único   |
| description          | String opcional |
| status               | Enum            |
| createdAt, updatedAt | DateTime        |

| Component            | Tipo            |
| -------------------- | --------------- |
| id                   | String (UUID)   |
| projectId            | String (FK)     |
| name                 | String          |
| slug                 | String          |
| description          | String opcional |
| type                 | Enum            |
| lifecycle            | Enum            |
| createdAt, updatedAt | DateTime        |

A definir no plano da sprint: valores dos enums, regra de exclusão de projeto com componentes e unicidade do slug de componente.

## Entregas

- **Banco:** modelos, enums, relacionamentos, migrations e seed de desenvolvimento.
- **Backend:** entidades, schemas Zod, DTOs, contratos e repositories Prisma, casos de uso, endpoints e tratamento de erros padronizado.
- **Frontend:** ViewModels, hooks do TanStack Query, listagem, cadastro, edição, exclusão com confirmação, detalhes, gestão de componentes, pesquisa, filtros, paginação, estados de interface e indicadores reais na visão geral.
- **Testes:** unitários, de integração e E2E, além de lint, tipos e build.

## Rotas

`/catalog`, `/catalog/new`, `/catalog/[slug]` e `/catalog/[slug]/edit`.

## Endpoints

| Recurso           | Coleção   | Item                          |
| ----------------- | --------- | ----------------------------- |
| `/api/projects`   | GET, POST | GET, PATCH, DELETE em `/[id]` |
| `/api/components` | GET, POST | GET, PATCH, DELETE em `/[id]` |

## Critérios de aceite

- CRUD completo, com dados persistidos no SQLite.
- Validação no cliente e no servidor, sem registros duplicados.
- Relacionamento entre projetos e componentes.
- Pesquisa, filtros e paginação funcionais.
- Visão geral com dados reais.
- Testes passando e documentação atualizada.

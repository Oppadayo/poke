# Sprint 3: Integração com GitHub

Escopo registrado em 2026-12-29 e implementado na mesma data.

**Objetivo:** conectar o Poke aos repositórios do GitHub, importar projetos e reunir informações de desenvolvimento. Somente leitura: criar branches, abrir pull requests e executar pipelines ficam para versões futuras.

## Entregas

- **Conexão:** Octokit, autenticação por Personal Access Token, validação, desconexão e tratamento de token inválido ou expirado. Credenciais só no servidor.
- **Arquitetura:** contrato de provider Git, adapter do GitHub, entidades, DTOs, schemas, repositories e casos de uso, com espaço para GitLab e Azure DevOps.
- **Repositórios:** listar públicos e privados autorizados, pesquisar, filtrar, paginar, importar um ou vários, associar a projetos e componentes, criar projeto a partir de repositório, identificar linguagens e branch principal, sem duplicar importações.
- **Desenvolvimento:** commits, branches, pull requests, issues, README, releases, tags, GitHub Actions e situação das pipelines.
- **Sincronização:** manual e idempotente, com histórico, data da última atualização, rate limits, cache e invalidação.
- **Visão geral:** total de repositórios, pull requests e issues abertas, últimos commits, pipelines com falha, repositórios atualizados recentemente e distribuição de linguagens.

## Modelo proposto

| Integration          | Tipo              |
| -------------------- | ----------------- |
| id                   | String (UUID)     |
| provider, status     | Enum              |
| username             | String            |
| avatarUrl            | String opcional   |
| lastSyncAt           | DateTime opcional |
| createdAt, updatedAt | DateTime          |

| Repository                         | Tipo                 |
| ---------------------------------- | -------------------- |
| id                                 | String (UUID)        |
| externalId                         | String               |
| integrationId                      | String (FK)          |
| projectId, componentId             | String opcional (FK) |
| name, fullName, url, defaultBranch | String               |
| description, language              | String opcional      |
| visibility                         | Enum                 |
| stars, forks, openIssues           | Int                  |
| lastPushAt, lastSyncAt             | DateTime opcional    |
| createdAt, updatedAt               | DateTime             |

| SyncHistory      | Tipo              |
| ---------------- | ----------------- |
| id               | String (UUID)     |
| integrationId    | String (FK)       |
| status           | Enum              |
| recordsProcessed | Int               |
| errorMessage     | String opcional   |
| startedAt        | DateTime          |
| finishedAt       | DateTime opcional |

## Estrutura

`src/integrations/github/` recebe `github.client.ts`, `github.adapter.ts`, `github.mapper.ts`, `github.types.ts` e `github.errors.ts`. Os módulos `src/modules/integrations/` e `src/modules/repositories/` seguem as quatro camadas do catálogo.

## Rotas

| Rota                            | Função                                                                                                      |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `/repositories`                 | Listagem                                                                                                    |
| `/repositories/[id]`            | Detalhes, em abas: Overview, README, Commits, Branches, Pull Requests, Issues, Actions, Releases e Settings |
| `/repositories/import`          | Importação                                                                                                  |
| `/settings/integrations`        | Integrações                                                                                                 |
| `/settings/integrations/github` | Configuração do GitHub                                                                                      |

## Endpoints

| Método | Endpoint                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------------ |
| POST   | `/api/integrations/github/connect`                                                                                       |
| DELETE | `/api/integrations/github/disconnect`                                                                                    |
| GET    | `/api/integrations/github/status`                                                                                        |
| GET    | `/api/integrations/github/repositories`                                                                                  |
| POST   | `/api/integrations/github/sync`                                                                                          |
| POST   | `/api/repositories/import`                                                                                               |
| GET    | `/api/repositories`                                                                                                      |
| GET    | `/api/repositories/[id]`                                                                                                 |
| GET    | `/api/repositories/[id]/` seguido de `commits`, `branches`, `pull-requests`, `issues`, `actions`, `readme` ou `releases` |

## Definições

- O token fica no `.env` do servidor. Desconectar mantém os repositórios importados. Veja o [ADR 0005](../adr/0005-github-integration.md).
- `Repository` ganhou campos para pull requests abertas, último commit e pipeline.
- Endpoints além da lista: `PATCH` e `DELETE /api/repositories/[id]`, para vincular e remover, e `/languages`.
- "Últimos commits" mostra o mais recente de cada repositório.

## Critérios de aceite

- Autenticação funcionando e repositórios reais listados e importados.
- Associação com os projetos da Sprint 2.
- Sincronização sem duplicação e com tratamento de erros da API.
- Nenhuma credencial exposta ao cliente.
- Testes, build e lint sem erros, e documentação atualizada.

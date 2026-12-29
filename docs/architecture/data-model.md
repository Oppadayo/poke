# Modelo de dados

O schema fica em [`schema.prisma`](../../prisma/schema.prisma). Os tipos de domínio são próprios e não dependem dos gerados pelo Prisma.

## Project

| Campo                    | Regra                                                    |
| ------------------------ | -------------------------------------------------------- |
| `id`                     | UUID, chave primária                                     |
| `name`                   | Obrigatório, até 80 caracteres                           |
| `slug`                   | Único. `new` é reservado, pois colide com `/catalog/new` |
| `description`            | Opcional, até 500 caracteres                             |
| `status`                 | `active`, `paused` ou `archived`; indexado               |
| `createdAt`, `updatedAt` | Preenchidos automaticamente                              |

## Component

| Campo                    | Regra                                          |
| ------------------------ | ---------------------------------------------- |
| `id`                     | UUID, chave primária                           |
| `projectId`              | Obrigatório; não muda após a criação           |
| `name`, `description`    | Mesmas regras do projeto                       |
| `slug`                   | Único dentro do projeto                        |
| `type`                   | `web`, `api`, `mobile`, `service` ou `library` |
| `lifecycle`              | `experimental`, `production` ou `deprecated`   |
| `createdAt`, `updatedAt` | Preenchidos automaticamente                    |

## Relacionamento

Um projeto tem zero ou mais componentes; um componente pertence a um projeto. O banco impede excluir um projeto que ainda tenha componentes (`onDelete: Restrict`).

Sem slug informado, ele é gerado a partir do nome. As restrições do banco decidem os conflitos, então gravações simultâneas não criam duplicados.

## Integration

Uma por provedor (`provider` é único). Guarda a conta, a situação (`connected`, `disconnected` ou `unauthorized`) e a última sincronização. **O token não fica no banco.** Desconectar muda a situação, sem excluir o registro.

## Repository

| Campo                                                    | Regra                                                                |
| -------------------------------------------------------- | -------------------------------------------------------------------- |
| `integrationId`, `externalId`                            | Únicos em conjunto: impedem importar duas vezes                      |
| `projectId`, `componentId`                               | Opcionais e indexados; o componente precisa ser do projeto           |
| `name`, `fullName`, `url`, `defaultBranch` e semelhantes | Copiados do provedor a cada sincronização                            |
| `openIssues`                                             | Sem pull requests, que o GitHub soma às issues                       |
| `openPullRequests`                                       | Nulo quando o token não pode ler                                     |
| `pipelineStatus`                                         | Pior resultado entre a última execução de cada workflow na principal |
| `latestCommit*`                                          | Último commit da branch principal                                    |

Os três últimos não estavam no modelo do escopo. Foram incluídos para a visão geral não consultar o GitHub a cada visita ([ADR 0005](../adr/0005-github-integration.md)).

Excluir um projeto ou componente desfaz o vínculo e mantém o repositório (`onDelete: SetNull`).

## SyncHistory

Uma linha por sincronização: `running`, `success`, `partial` ou `failed`. `errorMessage` traz um código de erro ou os nomes dos repositórios que falharam. Só uma sincronização roda por vez; após 10 minutos, uma execução sem fim é dada como interrompida.

## Próximas entidades

| Entidade                                | Sprint          |
| --------------------------------------- | --------------- |
| Documentation, Environment, HealthCheck | 4               |
| Dependency                              | Pós-MVP (0.4.0) |

Ao adicionar uma entidade, registre aqui cardinalidades, regras de exclusão, restrições, índices e identificadores únicos.

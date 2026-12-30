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

## Documentation

| Campo                       | Regra                                                                         |
| --------------------------- | ----------------------------------------------------------------------------- |
| `projectId`                 | Obrigatório; impede excluir o projeto (`Restrict`)                            |
| `componentId`               | Opcional; precisa ser do projeto; desfeito ao excluir o componente            |
| `repositoryId`, `path`      | Origem, nula quando escrito no Poke; únicos em conjunto                       |
| `title`, `content`          | Até 200 e 500.000 caracteres; vêm do arquivo quando importado                 |
| `searchText`                | Título e texto sem maiúsculas e acentos, para a pesquisa                      |
| `sourceUrl`, `imageBaseUrl` | Página do arquivo e base das imagens; a segunda é nula em repositório privado |
| `importedAt`                | Última leitura do repositório                                                 |

Remover um repositório do Poke mantém os documentos, que passam a ser editáveis.

## Environment

| Campo                     | Regra                                                               |
| ------------------------- | ------------------------------------------------------------------- |
| `componentId`             | Obrigatório; não muda após a criação; impede excluir o componente   |
| `name`                    | Único no componente, até 80 caracteres                              |
| `kind`                    | `development`, `staging` ou `production`                            |
| `url`, `healthUrl`        | HTTP ou HTTPS, sem usuário e senha; `healthUrl` é opcional          |
| `hosting`, `description`  | Opcionais                                                           |
| `status`, `lastCheckedAt` | Última verificação; voltam ao estado inicial quando o endereço muda |

## HealthCheck

Uma linha por verificação, com situação, código HTTP, tempo de resposta e código do erro. É excluída com o ambiente (`Cascade`).

## Próximas entidades

| Entidade   | Sprint          |
| ---------- | --------------- |
| Dependency | Pós-MVP (0.4.0) |

Ao adicionar uma entidade, registre aqui cardinalidades, regras de exclusão, restrições, índices e identificadores únicos.

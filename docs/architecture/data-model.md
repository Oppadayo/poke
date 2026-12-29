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

## Próximas entidades

| Entidade                                | Sprint          |
| --------------------------------------- | --------------- |
| Repository, Integration, SyncHistory    | 3               |
| Documentation, Environment, HealthCheck | 4               |
| Dependency                              | Pós-MVP (0.4.0) |

Ao adicionar uma entidade, registre aqui cardinalidades, regras de exclusão, restrições, índices e identificadores únicos.

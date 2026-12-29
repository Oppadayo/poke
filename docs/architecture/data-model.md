# Modelo de dados

O schema ainda não tem modelos nem migrations. Cada entidade entra na sprint que a utiliza:

| Entidade                                | Sprint          |
| --------------------------------------- | --------------- |
| Project, Component                      | 2               |
| Repository, Integration, SyncHistory    | 3               |
| Documentation, Environment, HealthCheck | 4               |
| Dependency                              | Pós-MVP (0.4.0) |

Ao adicionar uma entidade, registre aqui cardinalidades, regras de exclusão, restrições, índices e identificadores únicos.

# API

Uso interno da interface. Sem autenticação, disponível apenas em `localhost`.

| Endpoint                                | Métodos            |
| --------------------------------------- | ------------------ |
| `/api/health`                           | GET                |
| `/api/projects`                         | GET, POST          |
| `/api/projects/[id]`                    | GET, PATCH, DELETE |
| `/api/components`                       | GET, POST          |
| `/api/components/[id]`                  | GET, PATCH, DELETE |
| `/api/integrations/github/status`       | GET                |
| `/api/integrations/github/connect`      | POST               |
| `/api/integrations/github/disconnect`   | DELETE             |
| `/api/integrations/github/repositories` | GET                |
| `/api/integrations/github/sync`         | POST               |
| `/api/repositories`                     | GET                |
| `/api/repositories/import`              | POST               |
| `/api/repositories/[id]`                | GET, PATCH, DELETE |
| `/api/repositories/[id]/[lista]`        | GET                |

`[lista]` é `commits`, `branches`, `pull-requests`, `issues`, `actions`, `releases`, `readme` ou `languages`.

## Listagens

Aceitam `q`, `page` (padrão 1) e `pageSize` (padrão 20, máximo 100). Projetos também filtram por `status`; componentes, por `projectId`, `type` e `lifecycle`; repositórios, por `visibility`, `language` e `projectId`.

```json
{ "items": [], "page": 1, "pageSize": 20, "total": 0 }
```

Uma página além do fim devolve a última existente. A pesquisa ignora maiúsculas e, no nome, também acentos.

## Repositórios

- `POST /api/repositories/import` recebe até 50 nomes e o destino no catálogo: `none`, `new_projects` ou `project`, este com `projectId`. A resposta traz um resultado por repositório; a falha de um não impede os demais.

  ```json
  { "fullNames": ["dono/nome"], "destination": { "type": "new_projects" } }
  ```

- `PATCH /api/repositories/[id]` altera só o vínculo: `projectId` e `componentId`, ou `null`. O componente precisa ser do projeto.
- `DELETE /api/repositories/[id]` remove do Poke. Nada muda no GitHub.
- `connect` e `sync` recebem `{}`. O token vem do servidor e nunca aparece nas respostas.
- As listas do GitHub aceitam `page` e respondem com `items`, `page` e `hasNext`, porque o total é desconhecido. `pull-requests` e `issues` aceitam `state` (`open`, `closed` ou `all`); `releases` aceita `kind=tags`.

## Erros

```json
{ "error": { "code": "conflict", "fields": { "slug": "duplicate" } } }
```

| Status | `code`                       | Causa                                                        |
| ------ | ---------------------------- | ------------------------------------------------------------ |
| 400    | `validation_error`           | Entrada inválida; `fields` indica os campos                  |
| 404    | `not_found`                  | Registro inexistente                                         |
| 409    | `conflict`                   | Registro duplicado                                           |
| 409    | `project_has_components`     | Exclusão de projeto com componentes                          |
| 409    | `integration_not_configured` | `GITHUB_TOKEN` ausente                                       |
| 409    | `integration_not_connected`  | GitHub desconectado                                          |
| 409    | `sync_in_progress`           | Outra sincronização em andamento                             |
| 404    | `provider_not_found`         | Repositório fora do alcance do token                         |
| 429    | `provider_rate_limited`      | Limite do GitHub; `retryAt` traz o horário, quando conhecido |
| 502    | `provider_unauthorized`      | Token recusado                                               |
| 502    | `provider_forbidden`         | Token sem a permissão necessária                             |
| 502    | `provider_unavailable`       | GitHub sem resposta em 10 segundos ou com falha              |
| 415    | `unsupported_media_type`     | Corpo sem `Content-Type: application/json`                   |
| 500    | `internal_error`             | Falha inesperada; o detalhe fica no log do servidor          |

A API devolve códigos e a interface os traduz. A exigência de `application/json` obriga o navegador a pedir permissão antes de gravar a partir de outro site, o que protege a API local.

Requisições com um `Host` que não seja local recebem 403, para que outro site não leia a API por DNS rebinding.

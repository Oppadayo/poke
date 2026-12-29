# API

Uso interno da interface. Sem autenticação, disponível apenas em `localhost`.

| Endpoint               | Métodos            |
| ---------------------- | ------------------ |
| `/api/health`          | GET                |
| `/api/projects`        | GET, POST          |
| `/api/projects/[id]`   | GET, PATCH, DELETE |
| `/api/components`      | GET, POST          |
| `/api/components/[id]` | GET, PATCH, DELETE |

## Listagens

Aceitam `q`, `page` (padrão 1) e `pageSize` (padrão 20, máximo 100). Projetos também filtram por `status`; componentes, por `projectId`, `type` e `lifecycle`.

```json
{ "items": [], "page": 1, "pageSize": 20, "total": 0 }
```

Uma página além do fim devolve a última existente. A pesquisa ignora maiúsculas e, no nome, também acentos.

## Erros

```json
{ "error": { "code": "conflict", "fields": { "slug": "duplicate" } } }
```

| Status | `code`                   | Causa                                               |
| ------ | ------------------------ | --------------------------------------------------- |
| 400    | `validation_error`       | Entrada inválida; `fields` indica os campos         |
| 404    | `not_found`              | Registro inexistente                                |
| 409    | `conflict`               | Slug já em uso                                      |
| 409    | `project_has_components` | Exclusão de projeto com componentes                 |
| 415    | `unsupported_media_type` | Corpo sem `Content-Type: application/json`          |
| 500    | `internal_error`         | Falha inesperada; o detalhe fica no log do servidor |

A API devolve códigos e a interface os traduz. A exigência de `application/json` obriga o navegador a pedir permissão antes de gravar a partir de outro site, o que protege a API local.

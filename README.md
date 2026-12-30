# Poke

Portal pessoal de desenvolvimento para centralizar projetos, repositórios, documentação e ambientes.

**Estado atual:** catálogo de projetos e componentes, integração de leitura com o GitHub, documentação, ambientes, pesquisa global, backup e execução com Docker (v0.1.0). Veja o [roadmap](docs/product/roadmap.md).

## Requisitos

- Node.js 24 ou superior
- npm 11

## Instalação

```bash
npm install
cp .env.example .env
npm run db:deploy
npm run dev
```

Abra <http://localhost:3000>. Para confirmar a conexão com o banco, acesse <http://localhost:3000/api/health>:

```json
{ "status": "ok", "checks": { "database": "up" } }
```

O `db:deploy` cria o arquivo SQLite e aplica as migrations. Execute-o também depois de atualizar o código. O Prisma Client é gerado durante o `npm install`.

## Docker

```bash
docker compose up -d --build
```

O banco fica em um volume e é preservado entre atualizações. Veja [Operação](docs/development/operations.md).

## GitHub

A integração é opcional. Crie um token de leitura, defina `GITHUB_TOKEN` no `.env` e conecte em **Configurações > Integrações**. O passo a passo está em [Conectar o GitHub](docs/development/github.md).

## Ambientes locais

Por segurança, as verificações recusam endereços locais e privados. Para liberar um serviço seu, inclua o host em `HEALTH_CHECK_ALLOWED_HOSTS`, no `.env`, e reinicie. Exemplo: `localhost:4000`.

## Comandos

| Comando                           | Função                                                   |
| --------------------------------- | -------------------------------------------------------- |
| `npm run dev`                     | Servidor de desenvolvimento                              |
| `npm run build` / `npm start`     | Build e execução de produção                             |
| `npm run lint`                    | ESLint                                                   |
| `npm run format`                  | Formata com Prettier                                     |
| `npm run typecheck`               | Verificação de tipos                                     |
| `npm test`                        | Testes unitários, de componentes e de integração         |
| `npm run test:e2e`                | Testes E2E (exige `npm run build` antes)                 |
| `npm run db:migrate`              | Cria e aplica migrations                                 |
| `npm run db:deploy`               | Aplica as migrations existentes                          |
| `npm run db:seed`                 | Cria projetos de exemplo, só se o catálogo estiver vazio |
| `npm run db:backup`               | Copia o banco para `backups/`                            |
| `npm run db:restore -- <arquivo>` | Restaura um backup                                       |
| `npm run db:studio`               | Abre o Prisma Studio                                     |

## Segurança

O Poke não tem autenticação e escuta apenas em `localhost`. Não o exponha em rede. O token do GitHub fica só no servidor.

## Documentação

- [Configuração do ambiente](docs/development/setup.md)
- [Operação: Docker, backup e atualização](docs/development/operations.md)
- [Arquitetura](docs/architecture/overview.md), [modelo de dados](docs/architecture/data-model.md) e [API](docs/architecture/api.md)
- [Design system](docs/ux/design-system.md) e [arquitetura da informação](docs/ux/information-architecture.md)
- [Convenções](docs/development/conventions.md) e [testes](docs/development/testing.md)
- [Decisões arquiteturais](docs/adr/)
- [Progresso](docs/development/PROGRESS.md)

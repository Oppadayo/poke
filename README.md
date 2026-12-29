# Poke

Portal pessoal de desenvolvimento para centralizar projetos, repositórios, documentação e ambientes.

**Estado atual:** catálogo de projetos e componentes, visão geral e temas (Sprint 2). A integração com o GitHub ainda não existe. Veja o [roadmap](docs/product/roadmap.md).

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

## Comandos

| Comando                       | Função                                                   |
| ----------------------------- | -------------------------------------------------------- |
| `npm run dev`                 | Servidor de desenvolvimento                              |
| `npm run build` / `npm start` | Build e execução de produção                             |
| `npm run lint`                | ESLint                                                   |
| `npm run format`              | Formata com Prettier                                     |
| `npm run typecheck`           | Verificação de tipos                                     |
| `npm test`                    | Testes unitários, de componentes e de integração         |
| `npm run test:e2e`            | Testes E2E (exige `npm run build` antes)                 |
| `npm run db:migrate`          | Cria e aplica migrations                                 |
| `npm run db:deploy`           | Aplica as migrations existentes                          |
| `npm run db:seed`             | Cria projetos de exemplo, só se o catálogo estiver vazio |
| `npm run db:studio`           | Abre o Prisma Studio                                     |

## Segurança

O Poke não tem autenticação e escuta apenas em `localhost`. Não o exponha em rede.

## Documentação

- [Configuração do ambiente](docs/development/setup.md)
- [Arquitetura](docs/architecture/overview.md), [modelo de dados](docs/architecture/data-model.md) e [API](docs/architecture/api.md)
- [Design system](docs/ux/design-system.md) e [arquitetura da informação](docs/ux/information-architecture.md)
- [Convenções](docs/development/conventions.md) e [testes](docs/development/testing.md)
- [Decisões arquiteturais](docs/adr/)
- [Progresso](docs/development/PROGRESS.md)

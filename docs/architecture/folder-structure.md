# Estrutura de pastas

```text
prisma/                 schema, migrations e seed
src/app/                rotas, layouts e endpoints
src/core/config/        validação do ambiente
src/core/database/      cliente Prisma
src/core/health/        caso de uso do health check
src/modules/            módulos de produto (overview, catalog, settings)
src/core/errors/        erros da aplicação
src/core/http/          validação e respostas dos endpoints
src/shared/api/         cliente HTTP da interface
src/shared/components/  componentes reutilizáveis (ui/ = Shadcn)
src/shared/i18n/        textos da interface
src/shared/navigation/  módulos do menu
src/shared/preferences/ tema e estado do menu
src/shared/utils/       utilitários
src/generated/          código gerado, fora do Git
tests/unit/             testes unitários e de componentes (.test.tsx)
tests/integration/      testes com SQLite real
tests/e2e/              testes Playwright
docs/                   documentação e ADRs
```

`src/integrations/` será criado na Sprint 3. Pastas vazias não são mantidas.

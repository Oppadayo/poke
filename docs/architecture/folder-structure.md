# Estrutura de pastas

```text
prisma/                 schema e, a partir da Sprint 2, migrations
src/app/                rotas, layouts e endpoints
src/core/config/        validação do ambiente
src/core/database/      cliente Prisma
src/core/health/        caso de uso do health check
src/shared/components/  componentes reutilizáveis (ui/ = Shadcn)
src/shared/utils/       utilitários
src/generated/          código gerado, fora do Git
tests/unit/             testes unitários e de componentes (.test.tsx)
tests/integration/      testes com SQLite real
tests/e2e/              testes Playwright
docs/                   documentação e ADRs
```

`src/modules/` e `src/integrations/` serão criados com seus primeiros arquivos reais. Pastas vazias não são mantidas.

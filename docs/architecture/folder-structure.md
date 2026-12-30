# Estrutura de pastas

```text
prisma/                 schema, migrations e seed
scripts/                backup e restauração do banco
src/app/                rotas, layouts e endpoints
src/core/config/        validação do ambiente
src/core/database/      cliente Prisma e backup
src/core/health/        caso de uso do health check
src/integrations/       adapters de serviços externos (github, http-probe)
src/modules/            módulos de produto
src/core/errors/        erros da aplicação
src/core/logging/       log do servidor, sem credenciais
src/core/http/          validação e respostas dos endpoints
src/shared/api/         cliente HTTP da interface
src/shared/components/  componentes reutilizáveis (ui/ = Shadcn)
src/shared/forms/       erros do servidor nos formulários
src/shared/i18n/        textos da interface
src/shared/hooks/       hooks reutilizáveis
src/shared/navigation/  módulos do menu
src/shared/preferences/ tema e estado do menu
src/shared/schemas/     validações comuns, como paginação
src/shared/utils/       utilitários
src/proxy.ts            recusa hosts não locais e outros sites
src/instrumentation.ts  valida a configuração ao iniciar
src/generated/          código gerado, fora do Git
tests/unit/             testes unitários e de componentes (.test.tsx)
tests/integration/      testes com SQLite real
tests/e2e/              testes Playwright
tests/support/          simulador da API do GitHub e verificações do E2E
docs/                   documentação e ADRs
backups/                cópias do banco, fora do Git
```

Pastas vazias não são mantidas.

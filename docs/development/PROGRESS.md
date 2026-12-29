# Progresso

**Atualizado em:** 2026-12-29
**Situação:** Sprint 0 aprovada. Sprint 1 em andamento.

## Sprints concluídas

- **Sprint 0, Fundação:** implementada e verificada localmente.

## Pendente da Sprint 0

- Executar a pipeline: o repositório ainda não tem remoto, então o workflow nunca rodou no GitHub.

## Arquivos importantes

- `CLAUDE.md`: regras permanentes.
- `prisma.config.ts` e `prisma/schema.prisma`: configuração do banco.
- `src/core/`: ambiente, banco e health check.
- `.github/workflows/ci.yml`: pipeline.

## Decisões técnicas

- [ADR 0001](../adr/0001-modular-monolith.md): monólito modular.
- [ADR 0002](../adr/0002-prisma-7-with-sqlite.md): Prisma 7 com SQLite.
- [ADR 0003](../adr/0003-pinned-toolchain.md): versões do ferramental.
- O scaffold existente foi mantido, com `cacheComponents` e `partialPrefetching` ativos.
- Os tokens de cor ainda são os padrões do Shadcn; a paleta do Poke entra na Sprint 1.

## Problemas conhecidos

- Avisos de peer dependency do ESLint 10 na instalação (ADR 0003).
- O Vitest avisa que o Vite mudará a forma de carregar a configuração em uma versão futura. Sem efeito hoje.
- `npm audit` aponta 4 vulnerabilidades altas em `effect` e `mysql2`, dependências da CLI do Prisma 7.10.1. O Poke não usa MySQL. A correção sugerida rebaixa o Prisma para a versão 6, então não foi aplicada. Verifique a cada atualização do Prisma 7.

## Próximas ações

1. Concluir a Sprint 1.
2. Apresentar o plano da Sprint 1: identidade, tokens, temas, layout e navegação.
3. Criar `docs/ux/design-system.md` e `docs/ux/information-architecture.md`.

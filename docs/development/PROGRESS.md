# Progresso

**Atualizado em:** 2026-12-29
**Situação:** Sprint 1 aprovada. Sprint 2 em andamento.

## Sprints

- **Sprint 0, Fundação:** concluída e aprovada. Commit `85ff133`, pipeline aprovada no GitHub.
- **Sprint 1, Interface base:** concluída e aprovada.

## Arquivos importantes

- `CLAUDE.md`: regras permanentes.
- `docs/ux/design-system.md`: guia canônico de interface.
- `src/app/globals.css`: tokens dos temas.
- `src/shared/components/layout/`: menu, cabeçalho e trilha.
- `src/shared/navigation/modules.ts`: módulos e disponibilidade.
- `src/shared/i18n/pt-BR.ts`: textos da interface.
- `src/shared/preferences/`: tema e estado do menu.
- `src/core/`: ambiente, banco e health check.

## Decisões técnicas

- ADRs [0001](../adr/0001-modular-monolith.md), [0002](../adr/0002-prisma-7-with-sqlite.md) e [0003](../adr/0003-pinned-toolchain.md).
- `cacheComponents` e `partialPrefetching` ativos.
- Preferências no `localStorage`, aplicadas por script no `<head>` antes da primeira pintura. Em cookie lido no servidor, as páginas deixariam de ser estáticas.
- Menu lateral próprio em vez do `sidebar` do Shadcn, que traz mais dependências do que o necessário.
- Toasts adiados para a Sprint 2, quando haverá operações a confirmar.

## Problemas conhecidos

- Avisos de peer dependency do ESLint 10 na instalação (ADR 0003).
- O Vitest avisa que o Vite mudará a forma de carregar a configuração em uma versão futura. Sem efeito hoje.
- `npm audit` aponta 4 vulnerabilidades altas em `effect` e `mysql2`, dependências da CLI do Prisma 7.10.1. O Poke não usa MySQL. A correção sugerida rebaixa o Prisma para a versão 6, então não foi aplicada. Verifique a cada atualização do Prisma 7.
- `npx shadcn add` para e espera confirmação quando um componente depende do `button`, que foi alterado. Responda "não" para não sobrescrevê-lo.
- A trilha mostra só o módulo. Subpáginas entram com o catálogo.
- A visão geral mostra sempre o estado vazio de projetos, pois ainda não há tabela para consultar.

## Próximas ações

1. Concluir a Sprint 2.

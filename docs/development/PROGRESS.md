# Progresso

**Atualizado em:** 2026-12-30
**Situação:** v0.1.0 aprovada; Sprint 5 concluída.

## Sprints

- **Sprint 0, Fundação:** concluída e aprovada.
- **Sprint 1, Interface base:** concluída e aprovada.
- **Sprint 2, Software Catalog:** concluída e aprovada.
- **Sprint 3, Integração GitHub:** concluída e aprovada. Verificada com um GitHub simulado e leituras públicas reais; falta conectar com um token real.
- **Sprint 4, Documentação e ambientes:** concluída e aprovada.
- **Sprint 5, Qualidade, segurança e entrega:** concluída e aprovada.

## Arquivos importantes

- `CLAUDE.md`: regras permanentes.
- `docs/ux/design-system.md`: guia canônico de interface.
- `src/modules/catalog/`: módulo de referência para os próximos, com as quatro camadas.
- `src/modules/catalog/infrastructure/catalog.ts`: ligação entre casos de uso e Prisma.
- `src/core/http/route-handler.ts`: validação e erros dos endpoints.
- `src/modules/integrations/domain/git-provider.ts`: contrato dos provedores Git.
- `src/integrations/github/`: adapter do GitHub.
- `src/integrations/http-probe/`: verificação de endereços e proteção contra SSRF.
- `src/core/database/backup.ts`: backup e restauração.
- `Dockerfile` e `compose.yaml`: entrega; veja [Operação](operations.md).
- `src/shared/navigation/modules.ts`: módulos do menu.
- `src/shared/i18n/pt-BR.ts`: textos da interface.
- `tests/e2e/serve.mjs`: sobe o E2E em um banco limpo.

## Decisões técnicas

- ADRs [0001](../adr/0001-modular-monolith.md), [0002](../adr/0002-prisma-7-with-sqlite.md), [0003](../adr/0003-pinned-toolchain.md), [0004](../adr/0004-catalog-data-flow.md), [0005](../adr/0005-github-integration.md), [0006](../adr/0006-documentation-and-health-checks.md) e [0007](../adr/0007-delivery-and-backup.md).
- Preferências no `localStorage`, aplicadas por script no `<head>` antes da primeira pintura.
- Menu lateral próprio em vez do `sidebar` do Shadcn.
- Projeto com componentes não pode ser excluído. O slug do componente é único no projeto.
- As listas são ordenadas pelo slug, porque o SQLite ordena nomes separando maiúsculas e acentos.

## Problemas conhecidos

- Avisos de peer dependency do ESLint 10 na instalação (ADR 0003).
- O Vitest avisa que o Vite mudará a forma de carregar a configuração em uma versão futura. Sem efeito hoje.
- `effect` e `mysql2`, dependências da CLI do Prisma 7.10.1, têm versões vulneráveis fixadas por ela. O `package.json` as substitui em `overrides`; remova quando o Prisma se atualizar.
- `node:sqlite`, usado no backup, é experimental no Node 24 e exibe um aviso.
- A Content Security Policy permite scripts inline, exigidos pelo Next.js com `cacheComponents` (ADR 0007).
- Backups são manuais e não são apagados automaticamente.
- Imagens de documentos sem HTTPS aparecem só como texto alternativo. As demais são carregadas do site de origem, que vê o IP de quem abre o documento.
- `npx shadcn add` para e espera confirmação quando um componente depende do `button`, que foi alterado. Responda "não" para não sobrescrevê-lo.
- Um projeto ou repositório inexistente mostra a mensagem certa, mas com status HTTP 200, porque a página já começou a ser enviada.
- A pesquisa na descrição diferencia acentos; no nome, não.
- A trilha mostra o slug do projeto, não o nome.
- Os seletores de projeto e componente listam até 100 opções.
- Imagens com caminho relativo em arquivos de repositórios privados aparecem só como texto alternativo.
- HTML dentro do Markdown é descartado.
- A trilha de documentos e ambientes mostra "Detalhes", não o nome.
- As verificações de ambientes são manuais, e o histórico não tem limpeza automática.

## Próximas ações

1. Conectar com um token real, conforme [Conectar o GitHub](github.md).
2. Com autorização, planejar a 0.2.0.

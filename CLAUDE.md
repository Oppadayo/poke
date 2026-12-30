@AGENTS.md

# Poke

Portal pessoal de desenvolvimento: monólito modular em Next.js (App Router), TypeScript strict, Prisma 7 e SQLite.
Leia [docs/development/PROGRESS.md](docs/development/PROGRESS.md) antes de começar: ele diz em que sprint o projeto está.

## Fluxo de trabalho

- Uma sprint por vez, conforme [docs/product/roadmap.md](docs/product/roadmap.md). Pare ao final e aguarde autorização para a próxima.
- Antes da sprint: apresente objetivo, plano, arquivos, dependências, riscos e critérios de aceite.
- Ao finalizar: rode todas as verificações, corrija as falhas e atualize `PROGRESS.md` e `CHANGELOG.md`.
- Não faça operações destrutivas nem commits sem autorização.

## Verificações

`npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` e `npm run test:e2e` (nesta ordem: o E2E usa o build).

## Regras de código

- Código, arquivos, identificadores e commits em inglês. Interface e documentação em português brasileiro.
- `domain` não importa React, Next.js, Prisma nem integrações. Tipos gerados pelo Prisma não saem de `infrastructure` e `core/database`.
- Endpoints validam a entrada, executam o caso de uso e devolvem a resposta. Server Components chamam casos de uso diretamente, não endpoints internos.
- Crie camadas, interfaces e pastas só quando tiverem responsabilidade concreta.
- Instale dependências só na sprint que as usa. Consulte os [ADRs](docs/adr/) antes de atualizar Prisma, TypeScript ou jsdom.
- Módulos novos seguem `src/modules/catalog`. Endpoints usam `handleRoute`, `parseQuery` e `parseBody`; erros são `AppError` com código, traduzido na interface.
- Serviços externos ficam em `src/integrations`, atrás de um contrato de domínio, com timeout e erros `provider_*`.
- Endereços informados pela pessoa usuária só são acessados por `src/integrations/http-probe`, que bloqueia SSRF.
- Migrations aplicadas não são editadas; crie outra.
- Nunca apresente dados fictícios como reais.
- Leia [docs/ux/design-system.md](docs/ux/design-system.md) antes de alterar a interface. Use os tokens, nunca cores soltas. Textos ficam em `src/shared/i18n/pt-BR.ts`.

## Armadilhas

- `cacheComponents` está ativo: `export const dynamic` não é aceito. Chame `await connection()` antes de consultar o SQLite por requisição, ou a consulta pode ser executada no build.
- O Next mantém páginas visitadas montadas e ocultas. Envolva formulários em `ResetOnNavigation` e, nos testes, use `getByRole`.
- No Prisma 7, `migrate dev` não executa `generate` nem o seed.
- `router.refresh()` pendente desfaz `history.replaceState`. Em telas com estado na URL, atualize o cache do TanStack Query.
- No Windows, execute o Vitest com `C:` maiúsculo no caminho; com `c:`, nenhum teste carrega.
- O cliente gerado fica em `src/generated/prisma`, fora do Git, e é recriado no `postinstall`.

## Segurança

- Credenciais só no servidor e só em `.env`. Nunca em logs, respostas ou código. No servidor, registre erros com `logError`, que remove o token.
- `src/proxy.ts` recusa hosts não locais e chamadas de outros sites à API. Não o remova enquanto não houver autenticação.
- Não há autenticação: o servidor escuta apenas em `localhost`, e o Compose publica só em `127.0.0.1`. Não altere isso antes de implementar controle de acesso.

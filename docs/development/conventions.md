# Convenções

- **Idioma:** código, arquivos e commits em inglês; interface e documentação em português brasileiro.
- **Arquivos:** `kebab-case`. Componentes React em `PascalCase` dentro do arquivo.
- **Imports:** alias `@/*` para `src/*`.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/pt-br/), por exemplo `feat: add project catalog`.
- **Formatação:** Prettier decide; ESLint não trata de estilo.
- **Componentes Shadcn:** adicione com `npx shadcn@latest add <nome>`; vão para `src/shared/components/ui`.
- **Erros:** o cliente recebe uma mensagem segura; o detalhe fica no log do servidor, sem valores sensíveis.
- **Decisões:** mudanças arquiteturais relevantes ganham um ADR em `docs/adr`.

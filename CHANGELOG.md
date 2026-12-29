# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Não lançado]

### Adicionado

- Base Next.js com TypeScript strict, Tailwind CSS e Shadcn UI.
- Prisma 7 com SQLite.
- Endpoint `GET /api/health`, com verificação do banco.
- Testes com Vitest, Testing Library e Playwright.
- Pipeline de CI no GitHub Actions.
- Design system com temas claro e escuro.
- Navegação com menu recolhível, gaveta em telas pequenas e trilha.
- Visão geral com a situação do sistema e dos módulos.
- Configurações de tema, salvas no navegador.
- Catálogo de projetos e componentes: cadastro, edição, exclusão, pesquisa, filtros e paginação.
- API de projetos e componentes, com erros padronizados.
- Indicadores do catálogo na visão geral.
- Seed com dados de exemplo para desenvolvimento.
- Integração com o GitHub, somente leitura: conexão por token, importação em lote, sincronização manual com histórico e vínculo com projetos e componentes.
- Detalhes do repositório: README, commits, branches, pull requests, issues, Actions, releases e tags.
- Indicadores dos repositórios na visão geral.

### Segurança

- O servidor recusa requisições cujo `Host` não seja local.

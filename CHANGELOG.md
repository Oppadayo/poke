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
- Visão geral com a situação do sistema.
- Configurações de tema, salvas no navegador.
- Catálogo de projetos e componentes: cadastro, edição, exclusão, pesquisa, filtros e paginação.
- API de projetos e componentes, com erros padronizados.
- Indicadores do catálogo na visão geral.
- Seed com dados de exemplo para desenvolvimento.
- Integração com o GitHub, somente leitura: conexão por token, importação em lote, sincronização manual com histórico e vínculo com projetos e componentes.
- Detalhes do repositório: README, commits, branches, pull requests, issues, Actions, releases e tags.
- Indicadores dos repositórios na visão geral.
- Documentação em Markdown por projeto e componente, escrita no Poke ou importada dos repositórios, com diagramas Mermaid.
- Ambientes por componente, com verificação manual de disponibilidade e histórico.
- Ambientes e documentos na página do projeto, e situação dos ambientes na visão geral.
- Pesquisa global no cabeçalho e por `Ctrl+K`.

### Corrigido

- Diálogos com formulário abrem com o foco no primeiro campo, e o foco volta ao botão de origem ao fechar.
- Contraste do botão principal sob o cursor no tema claro.

### Segurança

- As verificações de ambientes recusam endereços locais e privados, salvo os autorizados em `HEALTH_CHECK_ALLOWED_HOSTS`.
- O servidor recusa requisições cujo `Host` não seja local.

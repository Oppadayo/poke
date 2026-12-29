# ADR 0004: Fluxo de dados do catálogo

- **Status:** aceito
- **Contexto:** o catálogo tem páginas renderizadas no servidor e listas interativas, com pesquisa, filtros e edição.
- **Problema:** decidir quem busca os dados sem duplicar chamadas entre Server Components e endpoints.
- **Alternativas consideradas:** tudo no cliente com TanStack Query (página de detalhes abriria vazia); tudo no servidor com Server Actions (dispensaria os endpoints previstos no escopo).
- **Decisão:** o servidor chama os casos de uso diretamente para o projeto e os indicadores. As listas interativas e as gravações usam TanStack Query e os endpoints. Os filtros ficam na URL.
- **Justificativa:** cada dado tem uma única origem, e os filtros sobrevivem à recarga da página.
- **Consequências:** depois de gravar um projeto, é preciso invalidar o cache do TanStack Query e atualizar a rota. Filtros e paginação são feitos no banco, então o TanStack Table não foi adotado; reavalie se surgirem ordenação por coluna ou seleção em massa.

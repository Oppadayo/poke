# Testes

| Tipo       | Local                         | Ambiente                     | Comando                             |
| ---------- | ----------------------------- | ---------------------------- | ----------------------------------- |
| Unitário   | `tests/unit/*.test.ts`        | Node                         | `npm run test:unit`                 |
| Componente | `tests/unit/*.test.tsx`       | jsdom                        | `npm run test:unit`                 |
| Integração | `tests/integration/*.test.ts` | Node e SQLite temporário     | `npm run test:integration`          |
| E2E        | `tests/e2e/*.spec.ts`         | Chromium e build de produção | `npm run build && npm run test:e2e` |
| Docker     | `tests/docker/smoke.mjs`      | Docker Compose               | `npm run test:docker`               |

- Testes de integração usam um banco real em pasta temporária, nunca o banco de desenvolvimento.
- O E2E sobe o servidor na porta 3100 e recria `prisma/e2e.db` a cada execução. Os testes rodam em paralelo no mesmo banco: use nomes únicos.
- Em páginas já visitadas, o Next mantém a tela anterior oculta. Use `getByRole`, que ignora elementos ocultos, em vez de `getByLabel`.
- O E2E verifica todas as rotas com axe, nos dois temas, em 320 px e 1280 px. Inclua cada rota nova em `tests/e2e/shell.spec.ts`.
- `tests/support/fake-github.mjs` simula a API do GitHub na integração e no E2E. Nenhum teste acessa o GitHub ou usa um token real.
- `serve.mjs` também abre um serviço na porta 3101 para as verificações de ambientes: `/down` responde 503 e o restante, 200.
- O teste do Docker usa projeto, volume e porta (3200) próprios e os remove no fim. Verifica persistência, backup, restauração e o conteúdo da imagem.
- Em `github.spec.ts` os testes rodam em ordem, porque compartilham a conexão.
- Respostas controladas de serviços externos são aceitas em testes, nunca na aplicação.

# Testes

| Tipo       | Local                         | Ambiente                     | Comando                             |
| ---------- | ----------------------------- | ---------------------------- | ----------------------------------- |
| Unitário   | `tests/unit/*.test.ts`        | Node                         | `npm run test:unit`                 |
| Componente | `tests/unit/*.test.tsx`       | jsdom                        | `npm run test:unit`                 |
| Integração | `tests/integration/*.test.ts` | Node e SQLite temporário     | `npm run test:integration`          |
| E2E        | `tests/e2e/*.spec.ts`         | Chromium e build de produção | `npm run build && npm run test:e2e` |

- Testes de integração usam um banco real em pasta temporária, nunca o banco de desenvolvimento.
- O E2E sobe o servidor na porta 3100 com `prisma/e2e.db`.
- Respostas controladas de serviços externos são aceitas em testes, nunca na aplicação.

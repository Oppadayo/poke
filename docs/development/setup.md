# Configuração do ambiente

1. Instale o Node.js 24 ou superior.
2. Execute `npm install`. O `postinstall` gera o Prisma Client.
3. Copie `.env.example` para `.env`.
4. Execute `npm run dev` e abra <http://localhost:3000/api/health>.

Para os testes E2E, instale o navegador uma vez: `npx playwright install chromium`.

## Variáveis de ambiente

| Variável       | Padrão                 | Descrição                                  |
| -------------- | ---------------------- | ------------------------------------------ |
| `DATABASE_URL` | `file:./prisma/dev.db` | Arquivo SQLite, relativo à raiz do projeto |

## Problemas comuns

- **`better-sqlite3` não carrega:** o binário nativo depende da versão do Node. Após trocar de versão, execute `npm rebuild better-sqlite3`.
- **Health check retorna 503:** confira `DATABASE_URL`. A pasta do arquivo precisa existir.
- **O npm avisa sobre scripts de instalação:** os três necessários estão aprovados em `allowScripts`, no `package.json`, presos à versão. Ao atualizar esses pacotes, aprove de novo com `npm install-scripts approve <pacote>`.

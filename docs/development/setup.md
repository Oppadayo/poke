# Configuração do ambiente

1. Instale o Node.js 24 ou superior.
2. Execute `npm install`. O `postinstall` gera o Prisma Client.
3. Copie `.env.example` para `.env`.
4. Execute `npm run db:deploy` para criar o banco.
5. Opcional: `npm run db:seed` cria projetos de exemplo em um catálogo vazio.
6. Execute `npm run dev` e abra <http://localhost:3000/api/health>.

Para os testes E2E, instale o navegador uma vez: `npx playwright install chromium`.

## Variáveis de ambiente

| Variável                     | Padrão                   | Descrição                                                                                                            |
| ---------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`               | `file:./prisma/dev.db`   | Arquivo SQLite, relativo à raiz do projeto                                                                           |
| `GITHUB_TOKEN`               | vazio                    | Token de leitura; veja [Conectar o GitHub](github.md)                                                                |
| `GITHUB_API_URL`             | `https://api.github.com` | API do GitHub; aceita só HTTPS ou `localhost`                                                                        |
| `HEALTH_CHECK_ALLOWED_HOSTS` | vazio                    | Hosts locais ou privados que podem ser verificados, como `localhost:4000,192.168.0.10`; sem porta, vale qualquer uma |

## Problemas comuns

- **Ambiente "Bloqueado":** o endereço é local ou reservado. Inclua o host em `HEALTH_CHECK_ALLOWED_HOSTS` e reinicie. Autorize só serviços seus.
- **"Forbidden host":** abra o Poke por `localhost` ou `127.0.0.1`. Outros endereços são recusados.
- **`better-sqlite3` não carrega:** o binário nativo depende da versão do Node. Após trocar de versão, execute `npm rebuild better-sqlite3`.
- **Health check retorna 503:** confira `DATABASE_URL`. A pasta do arquivo precisa existir.
- **As páginas mostram erro, mas o health check responde 200:** faltam migrations. Execute `npm run db:deploy`.
- **O npm avisa sobre scripts de instalação:** os três necessários estão aprovados em `allowScripts`, no `package.json`, presos à versão. Ao atualizar esses pacotes, aprove de novo com `npm install-scripts approve <pacote>`.

# Operação

## Executar com Docker

Requer Docker com Compose 2.

```bash
docker compose up -d --build
```

Abra <http://localhost:3000>. O serviço `tools` cria o banco e aplica as migrations; depois, o `app` inicia.

- **Porta:** defina `POKE_PORT` se a 3000 estiver em uso.
- **Variáveis:** o Compose lê `GITHUB_TOKEN` e `HEALTH_CHECK_ALLOWED_HOSTS` do `.env`. Depois de alterá-las, execute `docker compose up -d`.
- **Dados:** ficam no volume `poke_data`, separado do banco de desenvolvimento. `docker compose down` os preserva; `docker compose down -v` os apaga.
- **Serviços desta máquina:** dentro do contêiner, `localhost` é o próprio contêiner. Cadastre o ambiente com `host.docker.internal`, por exemplo `http://host.docker.internal:4000`, e inclua `host.docker.internal:4000` em `HEALTH_CHECK_ALLOWED_HOSTS`.
- **Logs:** `docker compose logs app`.

A porta é publicada só em `127.0.0.1`. Não altere isso: o Poke não tem autenticação.

## Backup

| Ação      | Local                             | Docker                                                          |
| --------- | --------------------------------- | --------------------------------------------------------------- |
| Criar     | `npm run db:backup`               | `docker compose run --rm tools npm run db:backup`               |
| Restaurar | `npm run db:restore -- <arquivo>` | `docker compose run --rm tools npm run db:restore -- <arquivo>` |

Os arquivos ficam em `backups/`, fora do Git, com a data em UTC no nome. O Poke pode continuar aberto durante o backup.

- O backup contém todos os dados do Poke, inclusive informações de repositórios privados. O token do GitHub não faz parte dele.
- Nada é apagado automaticamente. Copie os arquivos importantes para fora desta máquina.

### Restaurar

1. Feche o Poke, ou execute `docker compose stop app`.
2. Execute o comando de restauração. Ele verifica o arquivo e salva antes uma cópia dos dados atuais.
3. Se o backup for de uma versão anterior, execute `npm run db:deploy`, ou `docker compose run --rm tools`.
4. Abra o Poke de novo, ou execute `docker compose start app`.

## Atualizar a versão

1. Crie um backup.
2. Atualize o código.
3. Execute `docker compose up -d --build`, ou `npm install`, `npm run db:deploy`, `npm run build` e `npm start`.

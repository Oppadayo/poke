# ADR 0002: Prisma 7 com SQLite

- **Status:** aceito
- **Contexto:** a aplicação é local e pode migrar para PostgreSQL. A especificação pede Prisma 7, mas a tag `latest` do npm já aponta para a versão 8.
- **Problema:** escolher a persistência e evitar uma atualização acidental de versão principal.
- **Alternativas consideradas:** Prisma 8 (exige Node 24.11 e o ambiente atual tem 24.3); PostgreSQL desde já (exige um serviço em execução).
- **Decisão:** Prisma 7.10.1, em versão exata, com SQLite pelo adapter `better-sqlite3`.
- **Justificativa:** cumpre a especificação, funciona no Node instalado e dispensa servidor de banco.
- **Consequências:** `npx prisma` sugere a versão 8; ignore até haver um novo ADR. `better-sqlite3` é nativo e precisa ser recompilado ao trocar o Node. Migrar para PostgreSQL exige trocar adapter e provider, recriar as migrations e transferir os dados.

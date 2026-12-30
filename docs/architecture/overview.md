# Arquitetura

O Poke é um monólito modular ([ADR 0001](../adr/0001-modular-monolith.md)). Cada módulo de produto é uma fatia vertical com até quatro camadas.

| Camada         | Responsabilidade                            | Pode depender de    |
| -------------- | ------------------------------------------- | ------------------- |
| Domain         | Entidades, regras e contratos de repository | Nada externo        |
| Application    | Casos de uso, DTOs e schemas                | Domain              |
| Infrastructure | Prisma, adapters e mapeamento               | Domain, Application |
| Presentation   | Views, ViewModels, hooks e componentes      | Application         |

O [catálogo](../../src/modules/catalog/) é o módulo de referência: tem as quatro camadas e uma [raiz de composição](../../src/modules/catalog/infrastructure/catalog.ts) que liga os casos de uso ao Prisma. O fluxo de dados está no [ADR 0004](../adr/0004-catalog-data-flow.md) e os endpoints, na [referência da API](api.md).

## Integrações externas

`src/integrations/github` traduz a API do GitHub para o contrato [`GitProvider`](../../src/modules/integrations/domain/git-provider.ts). O módulo `integrations` cuida da conexão e escolhe o adapter; `repositories` importa, sincroniza e lê, sem conhecer o GitHub. As dependências seguem uma direção: `repositories` usa `integrations` e `catalog`, nunca o contrário. Detalhes no [ADR 0005](../adr/0005-github-integration.md).

`src/integrations/http-probe` consulta os endereços dos ambientes e implementa o contrato `HealthProbe`. A proteção contra SSRF fica nele ([ADR 0006](../adr/0006-documentation-and-health-checks.md)).

## Documentação, ambientes e pesquisa

- `documentation` usa `catalog` para validar o vínculo e `repositories` para ler arquivos.
- `environments` usa `catalog` e recebe a verificação por injeção.
- `search` só consulta os outros módulos. Cada um pesquisa os próprios dados.

## Health check do Poke

`GET /api/health` segue a mesma direção de dependência:

1. A [rota](../../src/app/api/health/route.ts) aguarda a requisição e traduz o resultado em HTTP.
2. O [caso de uso](../../src/core/health/get-system-health.ts) decide o estado e não conhece Prisma nem Next.js.
3. A [montagem](../../src/core/health/check-system-health.ts) liga o caso de uso ao banco e é usada pela rota e pela visão geral.
4. O [cliente do banco](../../src/core/database/client.ts) executa a consulta.

Responde 200 quando o banco está acessível e 503 quando não está. O erro vai para o log do servidor; a resposta não traz detalhes. O teste confirma a conexão, não a aplicação das migrations.

## Configuração

As variáveis de ambiente são validadas em [`env.ts`](../../src/core/config/env.ts), usado pela aplicação, pela CLI do Prisma e pelos scripts de backup. Um valor inválido impede o Poke de iniciar.

## Entrega

A imagem Docker, o volume do banco e o backup estão no [ADR 0007](../adr/0007-delivery-and-backup.md) e no guia de [operação](../development/operations.md). `next.config.ts` define os cabeçalhos de segurança.

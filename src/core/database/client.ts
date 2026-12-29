import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { parseEnv } from "@/core/config/env";
import { PrismaClient } from "@/generated/prisma/client";

export function createPrismaClient(url: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}

interface CachedClient {
  source: unknown;
  client: Pick<PrismaClient, "$disconnect">;
}

const globalCache = globalThis as unknown as { pokePrisma?: CachedClient };

/**
 * Kept on globalThis so hot reload in development reuses the connection.
 * Regenerating Prisma creates a new class, which replaces the cached client
 * without a restart. Clients are proxies, so `instanceof` does not work here.
 */
export function getPrismaClient(): PrismaClient {
  const cached = globalCache.pokePrisma;
  if (cached?.source === PrismaClient) return cached.client as PrismaClient;

  void cached?.client.$disconnect();
  const client = createPrismaClient(parseEnv(process.env).DATABASE_URL);
  globalCache.pokePrisma = { source: PrismaClient, client };
  return client;
}

export async function pingDatabase(client: PrismaClient): Promise<void> {
  await client.$queryRaw`SELECT 1`;
}

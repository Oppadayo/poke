import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { parseEnv } from "@/core/config/env";
import { PrismaClient } from "@/generated/prisma/client";

export function createPrismaClient(url: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/** Kept on globalThis so hot reload in development reuses the connection. */
export function getPrismaClient(): PrismaClient {
  globalForPrisma.prisma ??= createPrismaClient(
    parseEnv(process.env).DATABASE_URL,
  );
  return globalForPrisma.prisma;
}

export async function pingDatabase(client: PrismaClient): Promise<void> {
  await client.$queryRaw`SELECT 1`;
}

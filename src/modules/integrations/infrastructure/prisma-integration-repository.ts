import { AppError } from "@/core/errors/app-error";
import type { PrismaClient } from "@/generated/prisma/client";
import type { IntegrationRepository } from "../domain/integration";

/** A sync still running after this long was interrupted, e.g. by a restart. */
const STALE_SYNC = 10 * 60 * 1000;

const integrationFields = {
  id: true,
  provider: true,
  username: true,
  avatarUrl: true,
  status: true,
  lastSyncAt: true,
} as const;

const syncFields = {
  id: true,
  status: true,
  recordsProcessed: true,
  errorMessage: true,
  startedAt: true,
  finishedAt: true,
} as const;

export function createPrismaIntegrationRepository(
  prisma: PrismaClient,
): IntegrationRepository {
  return {
    find: (provider) =>
      prisma.integration.findUnique({
        where: { provider },
        select: integrationFields,
      }),

    connect: (provider, account) =>
      prisma.integration.upsert({
        where: { provider },
        create: { ...account, provider, status: "connected" },
        update: { ...account, status: "connected" },
        select: integrationFields,
      }),

    async setStatus(id, status) {
      await prisma.integration.update({ where: { id }, data: { status } });
    },

    listSyncs: (integrationId, limit) =>
      prisma.syncHistory.findMany({
        where: { integrationId },
        orderBy: { startedAt: "desc" },
        take: limit,
        select: syncFields,
      }),

    startSync: (integrationId) =>
      prisma.$transaction(async (transaction) => {
        const running = { integrationId, status: "running" } as const;
        await transaction.syncHistory.updateMany({
          where: {
            ...running,
            startedAt: { lt: new Date(Date.now() - STALE_SYNC) },
          },
          data: {
            status: "failed",
            errorMessage: "interrupted",
            finishedAt: new Date(),
          },
        });
        if (await transaction.syncHistory.count({ where: running })) {
          throw new AppError("sync_in_progress");
        }
        return transaction.syncHistory.create({
          data: running,
          select: syncFields,
        });
      }),

    async finishSync(id, result) {
      const finishedAt = new Date();
      return prisma.syncHistory.update({
        where: { id },
        data: {
          ...result,
          finishedAt,
          ...(result.status !== "failed" && {
            integration: { update: { lastSyncAt: finishedAt } },
          }),
        },
        select: syncFields,
      });
    },
  };
}

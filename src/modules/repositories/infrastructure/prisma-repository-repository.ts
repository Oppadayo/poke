import { AppError } from "@/core/errors/app-error";
import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import type { RepositorySnapshot } from "@/modules/integrations/domain/git-provider";
import { clampPage } from "@/shared/types/page";
import type { Repository, RepositoryRepository } from "../domain/repository";

const include = {
  integration: { select: { provider: true } },
  project: { select: { id: true, name: true, slug: true } },
  component: { select: { id: true, name: true } },
} as const;

type RepositoryRecord = Prisma.RepositoryGetPayload<{
  include: typeof include;
}>;

function toDomain(record: RepositoryRecord): Repository {
  return {
    id: record.id,
    externalId: record.externalId,
    provider: record.integration.provider,
    name: record.name,
    fullName: record.fullName,
    description: record.description,
    url: record.url,
    defaultBranch: record.defaultBranch,
    language: record.language,
    visibility: record.visibility,
    stars: record.stars,
    forks: record.forks,
    openIssues: record.openIssues,
    openPullRequests: record.openPullRequests,
    pipelineStatus: record.pipelineStatus,
    latestCommit: record.latestCommitSha
      ? {
          sha: record.latestCommitSha,
          message: record.latestCommitMessage ?? "",
          author: record.latestCommitAuthor,
          url: record.latestCommitUrl ?? record.url,
          committedAt: record.latestCommitAt?.toISOString() ?? null,
        }
      : null,
    project: record.project,
    component: record.component,
    lastPushAt: record.lastPushAt,
    lastSyncAt: record.lastSyncAt,
  };
}

const toDate = (value: string | null | undefined) =>
  value ? new Date(value) : null;

function toRecord({
  latestCommit,
  lastPushAt,
  ...snapshot
}: RepositorySnapshot) {
  return {
    ...snapshot,
    latestCommitSha: latestCommit?.sha ?? null,
    latestCommitMessage: latestCommit?.message ?? null,
    latestCommitAuthor: latestCommit?.author ?? null,
    latestCommitUrl: latestCommit?.url ?? null,
    latestCommitAt: toDate(latestCommit?.committedAt),
    lastPushAt: toDate(lastPushAt),
    lastSyncAt: new Date(),
  };
}

function translateError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") throw new AppError("conflict");
    if (error.code === "P2025") throw new AppError("not_found");
    if (error.code === "P2003") {
      throw new AppError("validation_error", { projectId: "not_found" });
    }
  }
  throw error;
}

export function createPrismaRepositoryRepository(
  prisma: PrismaClient,
): RepositoryRepository {
  const findMany = async (args: Prisma.RepositoryFindManyArgs) =>
    (await prisma.repository.findMany({ ...args, include })).map(toDomain);

  const byLastPush = [
    { lastPushAt: "desc" },
    { fullName: "asc" },
  ] satisfies Prisma.RepositoryOrderByWithRelationInput[];

  return {
    async list({ q, visibility, language, projectId, page, pageSize }) {
      const where = {
        visibility,
        language,
        projectId,
        OR: q
          ? [{ fullName: { contains: q } }, { description: { contains: q } }]
          : undefined,
      };
      const total = await prisma.repository.count({ where });
      const currentPage = clampPage({ page, pageSize }, total);
      const items = await findMany({
        where,
        orderBy: byLastPush,
        skip: (currentPage - 1) * pageSize,
        take: pageSize,
      });
      return { items, page: currentPage, pageSize, total };
    },

    async listLanguages() {
      const groups = await prisma.repository.groupBy({
        by: ["language"],
        orderBy: { language: "asc" },
      });
      return groups.flatMap(({ language }) => language ?? []);
    },

    listSyncTargets: (integrationId) =>
      prisma.repository.findMany({
        where: { integrationId },
        select: { id: true, externalId: true, fullName: true },
      }),

    async summarize(limit) {
      const [
        totals,
        languages,
        failingPipelines,
        latestCommits,
        recentlyPushed,
      ] = await Promise.all([
        prisma.repository.aggregate({
          _count: { _all: true },
          _sum: { openIssues: true, openPullRequests: true },
        }),
        prisma.repository.groupBy({
          by: ["language"],
          where: { language: { not: null } },
          _count: { _all: true },
        }),
        findMany({
          where: { pipelineStatus: "failure" },
          orderBy: byLastPush,
        }),
        findMany({
          where: { latestCommitAt: { not: null } },
          orderBy: { latestCommitAt: "desc" },
          take: limit,
        }),
        findMany({
          where: { lastPushAt: { not: null } },
          orderBy: byLastPush,
          take: limit,
        }),
      ]);
      return {
        total: totals._count._all,
        openIssues: totals._sum.openIssues ?? 0,
        openPullRequests: totals._sum.openPullRequests ?? 0,
        failingPipelines,
        latestCommits,
        recentlyPushed,
        languages: languages
          .map(({ language, _count }) => ({
            name: language ?? "",
            count: _count._all,
          }))
          .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
      };
    },

    async findById(id) {
      const record = await prisma.repository.findUnique({
        where: { id },
        include,
      });
      return record && toDomain(record);
    },

    create: (integrationId, snapshot, link) =>
      prisma.repository
        .create({
          data: { ...toRecord(snapshot), ...link, integrationId },
          select: { id: true },
        })
        .catch(translateError),

    async updateSnapshot(id, snapshot) {
      await prisma.repository.updateMany({
        where: { id },
        data: toRecord(snapshot),
      });
    },

    async updateLink(id, { projectId, componentId }) {
      await prisma.repository
        .update({ where: { id }, data: { projectId, componentId } })
        .catch(translateError);
    },

    async delete(id) {
      await prisma.repository.delete({ where: { id } }).catch(translateError);
    },
  };
}

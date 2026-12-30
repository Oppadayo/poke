import { AppError } from "@/core/errors/app-error";
import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import { clampPage } from "@/shared/types/page";
import type {
  Environment,
  EnvironmentRepository,
  HealthCheck,
} from "../domain/environment";

/** Older checks are deleted, so the local database does not grow forever. */
const KEPT_CHECKS = 100;

const checkFields = {
  id: true,
  status: true,
  httpStatus: true,
  latencyMs: true,
  errorCode: true,
  checkedAt: true,
} as const;

const newestFirst = [
  { checkedAt: "desc" },
  { id: "asc" },
] satisfies Prisma.HealthCheckOrderByWithRelationInput[];

const selection = {
  omit: { componentId: true },
  include: {
    component: {
      select: {
        id: true,
        name: true,
        project: { select: { id: true, name: true, slug: true } },
      },
    },
    checks: { select: checkFields, orderBy: newestFirst, take: 1 },
  },
} satisfies Prisma.EnvironmentDefaultArgs;

type EnvironmentRecord = Prisma.EnvironmentGetPayload<typeof selection>;
type CheckRecord = EnvironmentRecord["checks"][number];

const toCheck = (check: CheckRecord): HealthCheck => ({
  ...check,
  checkedAt: check.checkedAt.toISOString(),
});

function toDomain(record: EnvironmentRecord): Environment {
  const { component, checks, ...environment } = record;
  const { project, ...owner } = component;
  const isCurrent = environment.status !== "unchecked" && checks.length > 0;
  return {
    ...environment,
    component: owner,
    project,
    latestCheck: isCurrent ? toCheck(checks[0]) : null,
  };
}

const orderBy = [
  { component: { project: { slug: "asc" } } },
  { component: { slug: "asc" } },
  { name: "asc" },
  { id: "asc" },
] satisfies Prisma.EnvironmentOrderByWithRelationInput[];

function translateError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      throw new AppError("conflict", { name: "duplicate_name" });
    }
    if (error.code === "P2025") throw new AppError("not_found");
    if (error.code === "P2003") {
      throw new AppError("validation_error", { componentId: "not_found" });
    }
  }
  throw error;
}

export function createPrismaEnvironmentRepository(
  prisma: PrismaClient,
): EnvironmentRepository {
  return {
    async list({ q, kind, status, projectId, componentId, page, pageSize }) {
      const where: Prisma.EnvironmentWhereInput = {
        kind,
        status,
        componentId,
        component: projectId ? { projectId } : undefined,
        OR: q
          ? [
              { name: { contains: q } },
              { url: { contains: q } },
              { hosting: { contains: q } },
              { component: { name: { contains: q } } },
              { component: { project: { name: { contains: q } } } },
            ]
          : undefined,
      };
      const total = await prisma.environment.count({ where });
      const currentPage = clampPage({ page, pageSize }, total);
      const records = await prisma.environment.findMany({
        where,
        ...selection,
        orderBy,
        skip: (currentPage - 1) * pageSize,
        take: pageSize,
      });
      return {
        items: records.map(toDomain),
        page: currentPage,
        pageSize,
        total,
      };
    },

    async listTargets() {
      const items = await prisma.environment.findMany({
        select: { id: true, url: true, healthUrl: true },
      });
      return items.map(({ id, url, healthUrl }) => ({
        id,
        url: healthUrl ?? url,
      }));
    },

    async countByStatus() {
      const groups = await prisma.environment.groupBy({
        by: ["status"],
        _count: { _all: true },
      });
      const counts = { unchecked: 0, up: 0, down: 0, blocked: 0 };
      for (const { status, _count } of groups) counts[status] = _count._all;
      return counts;
    },

    async listDown() {
      const records = await prisma.environment.findMany({
        where: { status: "down" },
        ...selection,
        orderBy,
      });
      return records.map(toDomain);
    },

    async findById(id) {
      const record = await prisma.environment.findUnique({
        where: { id },
        ...selection,
      });
      return record && toDomain(record);
    },

    create: (componentId, data) =>
      prisma.environment
        .create({ data: { ...data, componentId }, select: { id: true } })
        .catch(translateError),

    async update(id, data) {
      await prisma
        .$transaction(async (transaction) => {
          const before = await transaction.environment.findUnique({
            where: { id },
            select: { url: true, healthUrl: true },
          });
          const after = { ...before, ...data };
          const hasMoved =
            (before?.healthUrl ?? before?.url) !==
            (after.healthUrl ?? after.url);
          await transaction.environment.update({
            where: { id },
            data: {
              ...data,
              ...(hasMoved && { status: "unchecked", lastCheckedAt: null }),
            },
          });
        })
        .catch(translateError);
    },

    async delete(id) {
      await prisma.environment.delete({ where: { id } }).catch(translateError);
    },

    async listChecks(environmentId, limit) {
      const checks = await prisma.healthCheck.findMany({
        where: { environmentId },
        select: checkFields,
        orderBy: newestFirst,
        take: limit,
      });
      return checks.map(toCheck);
    },

    recordCheck: (id, result) =>
      prisma.$transaction(async (transaction) => {
        const checkedAt = new Date();
        const { count } = await transaction.environment.updateMany({
          where: { id },
          data: { status: result.status, lastCheckedAt: checkedAt },
        });
        if (count === 0) return;
        await transaction.healthCheck.create({
          data: { ...result, checkedAt, environmentId: id },
        });
        const old = await transaction.healthCheck.findMany({
          where: { environmentId: id },
          select: { id: true },
          orderBy: newestFirst,
          skip: KEPT_CHECKS,
        });
        await transaction.healthCheck.deleteMany({
          where: { id: { in: old.map((check) => check.id) } },
        });
      }),
  };
}

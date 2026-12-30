import { AppError } from "@/core/errors/app-error";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { clampPage } from "@/shared/types/page";
import type { Project } from "../../domain/entities/project";
import type { ProjectRepository } from "../../domain/repositories/project-repository";
import { translatePrismaError } from "./prisma-errors";
import { searchConditions } from "./search";

const include = { _count: { select: { components: true } } } as const;

type ProjectRecord = Prisma.ProjectGetPayload<{ include: typeof include }>;

function toDomain({ _count, ...project }: ProjectRecord): Project {
  return { ...project, componentCount: _count.components };
}

export function createPrismaProjectRepository(
  prisma: PrismaClient,
): ProjectRepository {
  return {
    async list({ q, status, page, pageSize }) {
      const where = { status, OR: searchConditions(q) };
      const total = await prisma.project.count({ where });
      const currentPage = clampPage({ page, pageSize }, total);
      const records = await prisma.project.findMany({
        where,
        include,
        orderBy: { slug: "asc" },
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

    async listRecent(limit) {
      const records = await prisma.project.findMany({
        include,
        orderBy: { updatedAt: "desc" },
        take: limit,
      });
      return records.map(toDomain);
    },

    async countByStatus() {
      const groups = await prisma.project.groupBy({
        by: ["status"],
        _count: { _all: true },
      });
      const counts = { active: 0, paused: 0, archived: 0 };
      for (const { status, _count } of groups) counts[status] = _count._all;
      return counts;
    },

    async findById(id) {
      const record = await prisma.project.findUnique({
        where: { id },
        include,
      });
      return record && toDomain(record);
    },

    async findBySlug(slug) {
      const record = await prisma.project.findUnique({
        where: { slug },
        include,
      });
      return record && toDomain(record);
    },

    create: (data) =>
      prisma.project
        .create({ data, include })
        .then(toDomain, translatePrismaError),

    update: (id, data) =>
      prisma.project
        .update({ where: { id }, data, include })
        .then(toDomain, translatePrismaError),

    async delete(id) {
      await prisma.project.delete({ where: { id } }).catch(async (error) => {
        const components = await prisma.component.count({
          where: { projectId: id },
        });
        return translatePrismaError(
          error,
          new AppError(
            components > 0
              ? "project_has_components"
              : "project_has_documentation",
          ),
        );
      });
    },
  };
}

import { AppError } from "@/core/errors/app-error";
import type { PrismaClient } from "@/generated/prisma/client";
import { clampPage } from "@/shared/types/page";
import type { ComponentRepository } from "../../domain/repositories/component-repository";
import { translatePrismaError } from "./prisma-errors";
import { searchConditions } from "./search";

export function createPrismaComponentRepository(
  prisma: PrismaClient,
): ComponentRepository {
  return {
    async list({ projectId, q, type, lifecycle, page, pageSize }) {
      const where = { projectId, type, lifecycle, OR: searchConditions(q) };
      const total = await prisma.component.count({ where });
      const currentPage = clampPage({ page, pageSize }, total);
      const items = await prisma.component.findMany({
        where,
        orderBy: [{ slug: "asc" }, { id: "asc" }],
        skip: (currentPage - 1) * pageSize,
        take: pageSize,
      });
      return { items, page: currentPage, pageSize, total };
    },

    count: () => prisma.component.count(),

    findById: (id) => prisma.component.findUnique({ where: { id } }),

    create: (projectId, data) =>
      prisma.component
        .create({ data: { ...data, projectId } })
        .catch((error) =>
          translatePrismaError(
            error,
            new AppError("validation_error", { projectId: "not_found" }),
          ),
        ),

    update: (id, data) =>
      prisma.component
        .update({ where: { id }, data })
        .catch((error) => translatePrismaError(error)),

    async delete(id) {
      await prisma.component
        .delete({ where: { id } })
        .catch((error) =>
          translatePrismaError(
            error,
            new AppError("component_has_environments"),
          ),
        );
    },
  };
}

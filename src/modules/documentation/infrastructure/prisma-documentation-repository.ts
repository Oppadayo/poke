import { AppError } from "@/core/errors/app-error";
import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import { clampPage } from "@/shared/types/page";
import { foldText } from "@/shared/utils/text";
import type {
  DocumentationContent,
  DocumentationRepository,
} from "../domain/documentation";

const summaryFields = {
  id: true,
  title: true,
  path: true,
  importedAt: true,
  createdAt: true,
  updatedAt: true,
  project: { select: { id: true, name: true, slug: true } },
  component: { select: { id: true, name: true } },
  repository: { select: { id: true, fullName: true } },
} as const;

const allFields = {
  ...summaryFields,
  content: true,
  sourceUrl: true,
  imageBaseUrl: true,
} as const;

const orderBy = [
  { project: { slug: "asc" } },
  { component: { slug: "asc" } },
  { title: "asc" },
  { id: "asc" },
] satisfies Prisma.DocumentationOrderByWithRelationInput[];

const toSearchText = ({ title, content }: DocumentationContent) =>
  foldText(`${title}\n${content}`);

const searchCondition = (q?: string) =>
  q ? { contains: foldText(q) } : undefined;

function translateError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") throw new AppError("conflict");
    if (error.code === "P2025") throw new AppError("not_found");
  }
  throw error;
}

export function createPrismaDocumentationRepository(
  prisma: PrismaClient,
): DocumentationRepository {
  return {
    async list({ q, projectId, componentId, page, pageSize }) {
      const where = { projectId, componentId, searchText: searchCondition(q) };
      const total = await prisma.documentation.count({ where });
      const currentPage = clampPage({ page, pageSize }, total);
      const items = await prisma.documentation.findMany({
        where,
        select: summaryFields,
        orderBy,
        skip: (currentPage - 1) * pageSize,
        take: pageSize,
      });
      return { items, page: currentPage, pageSize, total };
    },

    search: (q, limit) =>
      prisma.documentation.findMany({
        where: { searchText: searchCondition(q) },
        select: allFields,
        orderBy: { updatedAt: "desc" },
        take: limit,
      }),

    findById: (id) =>
      prisma.documentation.findUnique({ where: { id }, select: allFields }),

    async listImported(repositoryId) {
      const items = await prisma.documentation.findMany({
        where: {
          repositoryId: repositoryId ?? { not: null },
          path: { not: null },
        },
        select: { id: true, repositoryId: true, path: true },
      });
      return items.flatMap((item) =>
        item.repositoryId && item.path
          ? { id: item.id, repositoryId: item.repositoryId, path: item.path }
          : [],
      );
    },

    create: (data) =>
      prisma.documentation.create({
        data: { ...data, searchText: toSearchText(data) },
        select: { id: true },
      }),

    async import(source, data) {
      await prisma.documentation
        .create({
          data: {
            ...source,
            ...data,
            searchText: toSearchText(data),
            importedAt: new Date(),
          },
        })
        .catch(translateError);
    },

    async update(id, data) {
      await prisma
        .$transaction(async (transaction) => {
          const { title, content } = await transaction.documentation.update({
            where: { id },
            data,
            select: { title: true, content: true },
          });
          await transaction.documentation.update({
            where: { id },
            data: { searchText: toSearchText({ title, content }) },
          });
        })
        .catch(translateError);
    },

    async refresh(id, data) {
      await prisma.documentation
        .update({
          where: { id },
          data: {
            ...data,
            searchText: toSearchText(data),
            importedAt: new Date(),
          },
        })
        .catch(translateError);
    },

    async delete(id) {
      await prisma.documentation
        .delete({ where: { id } })
        .catch(translateError);
    },
  };
}

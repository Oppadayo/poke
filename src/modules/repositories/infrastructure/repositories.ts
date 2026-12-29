import { getPrismaClient } from "@/core/database/client";
import { hasErrorCode } from "@/core/errors/app-error";
import type { PrismaClient } from "@/generated/prisma/client";
import { createCatalog } from "@/modules/catalog/infrastructure/catalog";
import { createIntegrations } from "@/modules/integrations/infrastructure/integrations";
import {
  createRepositoryUseCases,
  type CatalogGateway,
} from "../application/use-cases/repository-use-cases";
import { createSyncRepositories } from "../application/use-cases/sync-repositories";
import { createPrismaRepositoryRepository } from "./prisma-repository-repository";

const NAME_LIMIT = 80;
const DESCRIPTION_LIMIT = 500;

async function orNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (hasErrorCode(error, "not_found")) return null;
    throw error;
  }
}

function createCatalogGateway(prisma: PrismaClient): CatalogGateway {
  const { projects, components } = createCatalog(prisma);
  return {
    projectExists: async (id) => (await orNull(projects.get(id))) !== null,
    findComponentProject: async (id) =>
      (await orNull(components.get(id)))?.projectId ?? null,
    createProject: ({ name, description }) =>
      projects.create({
        name: name.slice(0, NAME_LIMIT),
        description: description?.slice(0, DESCRIPTION_LIMIT) || null,
        status: "active",
      }),
  };
}

export function createRepositories(prisma: PrismaClient) {
  const integrations = createIntegrations(prisma);
  const repositories = createPrismaRepositoryRepository(prisma);
  return {
    ...createRepositoryUseCases(
      repositories,
      integrations,
      createCatalogGateway(prisma),
    ),
    sync: createSyncRepositories(
      repositories,
      integrations,
      integrations.repository,
    ),
  };
}

export const getRepositories = () => createRepositories(getPrismaClient());

import { getPrismaClient } from "@/core/database/client";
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

function createCatalogGateway(prisma: PrismaClient): CatalogGateway {
  const { projects, validateLink } = createCatalog(prisma);
  return {
    validateLink,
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

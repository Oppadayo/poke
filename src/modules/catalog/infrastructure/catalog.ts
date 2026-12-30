import { getPrismaClient } from "@/core/database/client";
import type { PrismaClient } from "@/generated/prisma/client";
import { createComponentUseCases } from "../application/use-cases/component-use-cases";
import { createProjectUseCases } from "../application/use-cases/project-use-cases";
import { createValidateLink } from "../application/use-cases/validate-link";
import { createPrismaComponentRepository } from "./repositories/prisma-component-repository";
import { createPrismaProjectRepository } from "./repositories/prisma-project-repository";

/** Composition root of the module: connects use cases to Prisma. */
export function createCatalog(prisma: PrismaClient) {
  const projects = createPrismaProjectRepository(prisma);
  const components = createPrismaComponentRepository(prisma);
  return {
    projects: createProjectUseCases(projects, components),
    components: createComponentUseCases(components),
    validateLink: createValidateLink(projects, components),
  };
}

export const getCatalog = () => createCatalog(getPrismaClient());

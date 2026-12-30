import { getPrismaClient } from "@/core/database/client";
import type { PrismaClient } from "@/generated/prisma/client";
import { createCatalog } from "@/modules/catalog/infrastructure/catalog";
import { createRepositories } from "@/modules/repositories/infrastructure/repositories";
import { createDocumentationUseCases } from "../application/documentation-use-cases";
import { createPrismaDocumentationRepository } from "./prisma-documentation-repository";

export const createDocumentation = (prisma: PrismaClient) =>
  createDocumentationUseCases({
    documentation: createPrismaDocumentationRepository(prisma),
    validateLink: createCatalog(prisma).validateLink,
    readRepository: createRepositories(prisma).read,
  });

export const getDocumentation = () => createDocumentation(getPrismaClient());

import { parseEnv } from "@/core/config/env";
import { getPrismaClient } from "@/core/database/client";
import type { PrismaClient } from "@/generated/prisma/client";
import { createGitHubProvider } from "@/integrations/github/github.adapter";
import {
  createIntegrationUseCases,
  type CreateProvider,
} from "../application/integration-use-cases";
import type { GitProvider, GitProviderId } from "../domain/git-provider";
import { createPrismaIntegrationRepository } from "./prisma-integration-repository";

/** New providers, such as GitLab, are registered here. */
const factories: Record<GitProviderId, () => GitProvider | null> = {
  github() {
    const { GITHUB_TOKEN, GITHUB_API_URL } = parseEnv(process.env);
    if (!GITHUB_TOKEN) return null;
    return createGitHubProvider({
      token: GITHUB_TOKEN,
      baseUrl: GITHUB_API_URL,
    });
  },
};

const createProvider: CreateProvider = (id) => factories[id]();

export function createIntegrations(prisma: PrismaClient) {
  const repository = createPrismaIntegrationRepository(prisma);
  return {
    ...createIntegrationUseCases(repository, createProvider),
    repository,
  };
}

export const getIntegrations = () => createIntegrations(getPrismaClient());

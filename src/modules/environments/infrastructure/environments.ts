import { parseEnv } from "@/core/config/env";
import { getPrismaClient } from "@/core/database/client";
import type { PrismaClient } from "@/generated/prisma/client";
import { createHttpProbe } from "@/integrations/http-probe/http-probe";
import { createEnvironmentUseCases } from "../application/environment-use-cases";
import { createPrismaEnvironmentRepository } from "./prisma-environment-repository";

export const createEnvironments = (prisma: PrismaClient) =>
  createEnvironmentUseCases(
    createPrismaEnvironmentRepository(prisma),
    createHttpProbe({
      allowedHosts: parseEnv(process.env).HEALTH_CHECK_ALLOWED_HOSTS,
    }),
  );

export const getEnvironments = () => createEnvironments(getPrismaClient());

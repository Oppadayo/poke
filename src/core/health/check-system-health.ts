import { getPrismaClient, pingDatabase } from "@/core/database/client";
import { logError } from "@/core/logging/logger";
import { getSystemHealth } from "./get-system-health";

/** Shared by the health endpoint and the overview page. */
export function checkSystemHealth() {
  return getSystemHealth({
    pingDatabase: async () => pingDatabase(getPrismaClient()),
    onError: (error) => logError("Health check failed", error),
  });
}

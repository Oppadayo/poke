import { getPrismaClient, pingDatabase } from "@/core/database/client";
import { getSystemHealth } from "./get-system-health";

/** Shared by the health endpoint and the overview page. */
export function checkSystemHealth() {
  return getSystemHealth({
    pingDatabase: async () => pingDatabase(getPrismaClient()),
    onError: (error) => console.error("Health check failed", error),
  });
}

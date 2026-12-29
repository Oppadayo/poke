import { connection } from "next/server";
import { getPrismaClient, pingDatabase } from "@/core/database/client";
import { getSystemHealth } from "@/core/health/get-system-health";

export async function GET() {
  // SQLite queries can complete during prerendering; wait for a real request.
  await connection();

  const health = await getSystemHealth({
    pingDatabase: async () => pingDatabase(getPrismaClient()),
    onError: (error) => console.error("Health check failed", error),
  });

  return Response.json(health, {
    status: health.status === "ok" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}

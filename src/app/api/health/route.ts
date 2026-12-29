import { connection } from "next/server";
import { checkSystemHealth } from "@/core/health/check-system-health";

export async function GET() {
  // SQLite queries can complete during prerendering; wait for a real request.
  await connection();

  const health = await checkSystemHealth();

  return Response.json(health, {
    status: health.status === "ok" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}

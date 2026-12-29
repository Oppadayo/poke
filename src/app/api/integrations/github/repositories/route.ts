import { connection } from "next/server";
import { handleRoute } from "@/core/http/route-handler";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";

export async function GET() {
  await connection();
  return handleRoute(async () =>
    Response.json({ items: await getRepositories().listAvailable("github") }),
  );
}

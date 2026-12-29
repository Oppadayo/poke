import { connection } from "next/server";
import { handleRoute } from "@/core/http/route-handler";
import { toStatusDto } from "@/modules/integrations/application/integration-dtos";
import { getIntegrations } from "@/modules/integrations/infrastructure/integrations";

export async function GET() {
  await connection();
  return handleRoute(async () =>
    Response.json(toStatusDto(await getIntegrations().getStatus("github"))),
  );
}

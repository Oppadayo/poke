import { z } from "zod";
import { handleRoute, parseBody } from "@/core/http/route-handler";
import { toStatusDto } from "@/modules/integrations/application/integration-dtos";
import { getIntegrations } from "@/modules/integrations/infrastructure/integrations";

/** The token comes from the server environment, never from the request. */
export const POST = (request: Request) =>
  handleRoute(async () => {
    await parseBody(request, z.object({}));
    const integrations = getIntegrations();
    await integrations.connect("github");
    return Response.json(toStatusDto(await integrations.getStatus("github")));
  });

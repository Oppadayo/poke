import { z } from "zod";
import { handleRoute, parseBody } from "@/core/http/route-handler";
import { getEnvironments } from "@/modules/environments/infrastructure/environments";

export const POST = (request: Request) =>
  handleRoute(async () => {
    await parseBody(request, z.object({}));

    return Response.json(await getEnvironments().checkAll());
  });

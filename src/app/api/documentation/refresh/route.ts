import { z } from "zod";
import { handleRoute, parseBody } from "@/core/http/route-handler";
import { getDocumentation } from "@/modules/documentation/infrastructure/documentation";

export const POST = (request: Request) =>
  handleRoute(async () => {
    await parseBody(request, z.object({}));

    return Response.json(await getDocumentation().refreshAll());
  });

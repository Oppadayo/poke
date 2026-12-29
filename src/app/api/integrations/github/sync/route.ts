import { z } from "zod";
import { handleRoute, parseBody } from "@/core/http/route-handler";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";
import { serialize } from "@/shared/utils/serialize";

export const POST = (request: Request) =>
  handleRoute(async () => {
    await parseBody(request, z.object({}));
    return Response.json(serialize(await getRepositories().sync("github")));
  });

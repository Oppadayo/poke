import { z } from "zod";
import { handleRoute, parseBody } from "@/core/http/route-handler";
import { getEnvironments } from "@/modules/environments/infrastructure/environments";
import { serialize } from "@/shared/utils/serialize";
type Context = RouteContext<"/api/environments/[id]/check">;

export const POST = (request: Request, { params }: Context) =>
  handleRoute(async () => {
    await parseBody(request, z.object({}));
    const { id } = await params;
    return Response.json(serialize(await getEnvironments().check(id)));
  });

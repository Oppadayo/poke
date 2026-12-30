import { z } from "zod";
import { handleRoute, parseBody } from "@/core/http/route-handler";
import { getDocumentation } from "@/modules/documentation/infrastructure/documentation";
import { serialize } from "@/shared/utils/serialize";
type Context = RouteContext<"/api/documentation/[id]/refresh">;

export const POST = (request: Request, { params }: Context) =>
  handleRoute(async () => {
    await parseBody(request, z.object({}));
    const { id } = await params;
    return Response.json(serialize(await getDocumentation().refresh(id)));
  });

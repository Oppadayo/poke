import { handleRoute, parseBody } from "@/core/http/route-handler";
import { updateEnvironmentSchema } from "@/modules/environments/application/environment-schemas";
import { getEnvironments } from "@/modules/environments/infrastructure/environments";
import { serialize } from "@/shared/utils/serialize";

type Context = RouteContext<"/api/environments/[id]">;

export const GET = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    return Response.json(serialize(await getEnvironments().get(id)));
  });

export const PATCH = (request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    const input = await parseBody(request, updateEnvironmentSchema);
    return Response.json(serialize(await getEnvironments().update(id, input)));
  });

export const DELETE = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    await getEnvironments().delete(id);
    return new Response(null, { status: 204 });
  });

import { handleRoute, parseBody } from "@/core/http/route-handler";
import { updateDocumentationSchema } from "@/modules/documentation/application/documentation-schemas";
import { getDocumentation } from "@/modules/documentation/infrastructure/documentation";
import { serialize } from "@/shared/utils/serialize";

type Context = RouteContext<"/api/documentation/[id]">;

export const GET = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    return Response.json(serialize(await getDocumentation().get(id)));
  });

export const PATCH = (request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    const input = await parseBody(request, updateDocumentationSchema);
    return Response.json(serialize(await getDocumentation().update(id, input)));
  });

export const DELETE = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    await getDocumentation().delete(id);
    return new Response(null, { status: 204 });
  });

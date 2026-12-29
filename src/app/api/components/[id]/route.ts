import { handleRoute, parseBody } from "@/core/http/route-handler";
import { toComponentDto } from "@/modules/catalog/application/dtos/catalog-dtos";
import { updateComponentSchema } from "@/modules/catalog/application/schemas/component-schemas";
import { getCatalog } from "@/modules/catalog/infrastructure/catalog";

type Context = RouteContext<"/api/components/[id]">;

export const GET = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    return Response.json(toComponentDto(await getCatalog().components.get(id)));
  });

export const PATCH = (request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    const input = await parseBody(request, updateComponentSchema);
    const component = await getCatalog().components.update(id, input);
    return Response.json(toComponentDto(component));
  });

export const DELETE = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    await getCatalog().components.delete(id);
    return new Response(null, { status: 204 });
  });

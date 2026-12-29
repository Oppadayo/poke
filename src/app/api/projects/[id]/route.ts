import { handleRoute, parseBody } from "@/core/http/route-handler";
import { toProjectDto } from "@/modules/catalog/application/dtos/catalog-dtos";
import { updateProjectSchema } from "@/modules/catalog/application/schemas/project-schemas";
import { getCatalog } from "@/modules/catalog/infrastructure/catalog";

type Context = RouteContext<"/api/projects/[id]">;

export const GET = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    return Response.json(toProjectDto(await getCatalog().projects.get(id)));
  });

export const PATCH = (request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    const input = await parseBody(request, updateProjectSchema);
    const project = await getCatalog().projects.update(id, input);
    return Response.json(toProjectDto(project));
  });

export const DELETE = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    await getCatalog().projects.delete(id);
    return new Response(null, { status: 204 });
  });

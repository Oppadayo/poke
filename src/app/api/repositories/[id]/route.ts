import { handleRoute, parseBody } from "@/core/http/route-handler";
import { toRepositoryDto } from "@/modules/repositories/application/dtos/repository-dtos";
import { linkRepositorySchema } from "@/modules/repositories/application/schemas/repository-schemas";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";

type Context = RouteContext<"/api/repositories/[id]">;

export const GET = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    return Response.json(toRepositoryDto(await getRepositories().get(id)));
  });

/** Changes only the link to the catalog; the rest comes from the provider. */
export const PATCH = (request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    const link = await parseBody(request, linkRepositorySchema);
    return Response.json(
      toRepositoryDto(await getRepositories().link(id, link)),
    );
  });

/** Removes the repository from Poke, never from the provider. */
export const DELETE = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    await getRepositories().delete(id);
    return new Response(null, { status: 204 });
  });

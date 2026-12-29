import { handleRoute, parseQuery } from "@/core/http/route-handler";
import { releaseActivitySchema } from "@/modules/repositories/application/schemas/repository-schemas";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";

type Context = RouteContext<"/api/repositories/[id]/releases">;

export const GET = (request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    const { page, kind } = parseQuery(request, releaseActivitySchema);
    const repositories = getRepositories();
    const result =
      kind === "tags"
        ? await repositories.read(id, (git, name) => git.listTags(name, page))
        : await repositories.read(id, (git, name) =>
            git.listReleases(name, page),
          );
    return Response.json(result);
  });

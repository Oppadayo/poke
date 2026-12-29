import { handleRoute, parseQuery } from "@/core/http/route-handler";
import { itemActivitySchema } from "@/modules/repositories/application/schemas/repository-schemas";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";

type Context = RouteContext<"/api/repositories/[id]/issues">;

export const GET = (request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    const { page, state } = parseQuery(request, itemActivitySchema);
    const result = await getRepositories().read(id, (git, name) =>
      git.listIssues(name, page, state),
    );
    return Response.json(result);
  });

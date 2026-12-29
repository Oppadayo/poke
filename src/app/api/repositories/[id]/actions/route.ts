import { handleRoute, parseQuery } from "@/core/http/route-handler";
import { activitySchema } from "@/modules/repositories/application/schemas/repository-schemas";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";

type Context = RouteContext<"/api/repositories/[id]/actions">;

export const GET = (request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    const { page } = parseQuery(request, activitySchema);
    const result = await getRepositories().read(id, (git, name) =>
      git.listPipelineRuns(name, page),
    );
    return Response.json(result);
  });

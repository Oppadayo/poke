import { handleRoute } from "@/core/http/route-handler";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";

type Context = RouteContext<"/api/repositories/[id]/languages">;

export const GET = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    const result = await getRepositories().read(id, (git, name) =>
      git.listLanguages(name),
    );
    return Response.json(result);
  });

import { handleRoute } from "@/core/http/route-handler";
import { getEnvironments } from "@/modules/environments/infrastructure/environments";

type Context = RouteContext<"/api/environments/[id]/checks">;

export const GET = (_request: Request, { params }: Context) =>
  handleRoute(async () => {
    const { id } = await params;
    return Response.json({ items: await getEnvironments().listChecks(id) });
  });

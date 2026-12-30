import { handleRoute, parseQuery } from "@/core/http/route-handler";
import { searchQuerySchema } from "@/modules/search/application/search";
import { getSearch } from "@/modules/search/infrastructure/search";

export const GET = (request: Request) =>
  handleRoute(async () => {
    const { q } = parseQuery(request, searchQuerySchema);
    return Response.json(await getSearch()(q));
  });

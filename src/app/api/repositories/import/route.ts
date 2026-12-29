import { handleRoute, parseBody } from "@/core/http/route-handler";
import { importRepositoriesSchema } from "@/modules/repositories/application/schemas/repository-schemas";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";

export const POST = (request: Request) =>
  handleRoute(async () => {
    const input = await parseBody(request, importRepositoriesSchema);
    const results = await getRepositories().import(input);
    return Response.json({ results });
  });

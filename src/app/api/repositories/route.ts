import { handleRoute, parseQuery } from "@/core/http/route-handler";
import { toRepositoryDto } from "@/modules/repositories/application/dtos/repository-dtos";
import { listRepositoriesSchema } from "@/modules/repositories/application/schemas/repository-schemas";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";
import { toPageDto } from "@/shared/types/page";

export const GET = (request: Request) =>
  handleRoute(async () => {
    const filter = parseQuery(request, listRepositoriesSchema);
    const repositories = getRepositories();
    const [page, languages] = await Promise.all([
      repositories.list(filter),
      repositories.listLanguages(),
    ]);
    return Response.json({ ...toPageDto(page, toRepositoryDto), languages });
  });

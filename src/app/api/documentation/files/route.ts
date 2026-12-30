import { handleRoute, parseQuery } from "@/core/http/route-handler";
import { listFilesSchema } from "@/modules/documentation/application/documentation-schemas";
import { getDocumentation } from "@/modules/documentation/infrastructure/documentation";

/** Markdown files of an imported repository that can become documents. */
export const GET = (request: Request) =>
  handleRoute(async () => {
    const { repositoryId } = parseQuery(request, listFilesSchema);
    return Response.json(await getDocumentation().listFiles(repositoryId));
  });

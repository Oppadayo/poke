import { handleRoute, parseBody } from "@/core/http/route-handler";
import { importDocumentationSchema } from "@/modules/documentation/application/documentation-schemas";
import { getDocumentation } from "@/modules/documentation/infrastructure/documentation";

export const POST = (request: Request) =>
  handleRoute(async () => {
    const input = await parseBody(request, importDocumentationSchema);
    return Response.json({ results: await getDocumentation().import(input) });
  });

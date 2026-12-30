import { handleRoute, parseBody, parseQuery } from "@/core/http/route-handler";
import {
  createDocumentationSchema,
  listDocumentationSchema,
} from "@/modules/documentation/application/documentation-schemas";
import { getDocumentation } from "@/modules/documentation/infrastructure/documentation";
import { toPageDto } from "@/shared/types/page";
import { serialize } from "@/shared/utils/serialize";

export const GET = (request: Request) =>
  handleRoute(async () => {
    const filter = parseQuery(request, listDocumentationSchema);
    const page = await getDocumentation().list(filter);
    return Response.json(toPageDto(page, serialize));
  });

export const POST = (request: Request) =>
  handleRoute(async () => {
    const input = await parseBody(request, createDocumentationSchema);
    const created = await getDocumentation().create(input);
    return Response.json(serialize(created), { status: 201 });
  });

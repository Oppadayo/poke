import { handleRoute, parseBody, parseQuery } from "@/core/http/route-handler";
import { toComponentDto } from "@/modules/catalog/application/dtos/catalog-dtos";
import {
  createComponentSchema,
  listComponentsSchema,
} from "@/modules/catalog/application/schemas/component-schemas";
import { getCatalog } from "@/modules/catalog/infrastructure/catalog";
import { toPageDto } from "@/shared/types/page";

export const GET = (request: Request) =>
  handleRoute(async () => {
    const filter = parseQuery(request, listComponentsSchema);
    const page = await getCatalog().components.list(filter);
    return Response.json(toPageDto(page, toComponentDto));
  });

export const POST = (request: Request) =>
  handleRoute(async () => {
    const input = await parseBody(request, createComponentSchema);
    const component = await getCatalog().components.create(input);
    return Response.json(toComponentDto(component), { status: 201 });
  });

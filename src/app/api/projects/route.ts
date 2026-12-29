import { handleRoute, parseBody, parseQuery } from "@/core/http/route-handler";
import { toProjectDto } from "@/modules/catalog/application/dtos/catalog-dtos";
import {
  createProjectSchema,
  listProjectsSchema,
} from "@/modules/catalog/application/schemas/project-schemas";
import { getCatalog } from "@/modules/catalog/infrastructure/catalog";
import { toPageDto } from "@/shared/types/page";

export const GET = (request: Request) =>
  handleRoute(async () => {
    const filter = parseQuery(request, listProjectsSchema);
    const page = await getCatalog().projects.list(filter);
    return Response.json(toPageDto(page, toProjectDto));
  });

export const POST = (request: Request) =>
  handleRoute(async () => {
    const input = await parseBody(request, createProjectSchema);
    const project = await getCatalog().projects.create(input);
    return Response.json(toProjectDto(project), { status: 201 });
  });

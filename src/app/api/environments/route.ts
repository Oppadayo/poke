import { handleRoute, parseBody, parseQuery } from "@/core/http/route-handler";
import {
  createEnvironmentSchema,
  listEnvironmentsSchema,
} from "@/modules/environments/application/environment-schemas";
import { getEnvironments } from "@/modules/environments/infrastructure/environments";
import { toPageDto } from "@/shared/types/page";
import { serialize } from "@/shared/utils/serialize";

export const GET = (request: Request) =>
  handleRoute(async () => {
    const filter = parseQuery(request, listEnvironmentsSchema);
    const page = await getEnvironments().list(filter);
    return Response.json(toPageDto(page, serialize));
  });

export const POST = (request: Request) =>
  handleRoute(async () => {
    const input = await parseBody(request, createEnvironmentSchema);
    const created = await getEnvironments().create(input);
    return Response.json(serialize(created), { status: 201 });
  });

import { handleRoute } from "@/core/http/route-handler";
import { getIntegrations } from "@/modules/integrations/infrastructure/integrations";

export const DELETE = () =>
  handleRoute(async () => {
    await getIntegrations().disconnect("github");
    return new Response(null, { status: 204 });
  });

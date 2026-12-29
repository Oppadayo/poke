import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiRequest, getErrorMessage } from "@/shared/api/api-client";
import { messages } from "@/shared/i18n";
import type {
  IntegrationStatusDto,
  SyncDto,
} from "../../application/integration-dtos";

const BASE = "/api/integrations/github";
const statusKey = ["integrations", "github"];

/** Integration changes affect repository data everywhere, stale or not. */
function useRefreshAll() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return async () => {
    router.refresh();
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: statusKey }),
      queryClient.invalidateQueries({ queryKey: ["repositories"] }),
    ]);
  };
}

export function useIntegrationStatus() {
  return useQuery({
    queryKey: statusKey,
    queryFn: () => apiRequest<IntegrationStatusDto>(`${BASE}/status`),
  });
}

/** Failures refresh too: a rejected token changes the integration status. */
export function useConnect() {
  const onSettled = useRefreshAll();
  return useMutation({
    mutationFn: () =>
      apiRequest<IntegrationStatusDto>(`${BASE}/connect`, {
        method: "POST",
        body: {},
      }),
    onSuccess: ({ integration }) =>
      toast.success(
        messages.integrations.github.connected(integration?.username ?? ""),
      ),
    onSettled,
  });
}

export function useDisconnect() {
  const onSettled = useRefreshAll();
  return useMutation({
    mutationFn: () =>
      apiRequest<void>(`${BASE}/disconnect`, { method: "DELETE" }),
    onSuccess: () => toast.success(messages.integrations.github.disconnected),
    onSettled,
  });
}

export function useSync() {
  const onSettled = useRefreshAll();
  const text = messages.integrations.sync;
  return useMutation({
    mutationFn: () =>
      apiRequest<SyncDto>(`${BASE}/sync`, { method: "POST", body: {} }),
    onSuccess({ status, recordsProcessed, errorMessage }) {
      if (status === "success") toast.success(text.done(recordsProcessed));
      else toast.warning(text.failedRepositories(errorMessage ?? ""));
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled,
  });
}

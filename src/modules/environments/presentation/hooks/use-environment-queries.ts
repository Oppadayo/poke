import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { EnvironmentDto } from "../../application/environment-dtos";
import type { EnvironmentFormData } from "../../application/environment-schemas";
import {
  environmentsApi,
  type EnvironmentListParams,
} from "../api/environments-api";

const KEY = "environments";

export function useEnvironments(params: EnvironmentListParams) {
  return useQuery({
    queryKey: [KEY, "list", params],
    queryFn: () => environmentsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

/** Starts with the data rendered by the server and follows later changes. */
export function useEnvironment(initialData: EnvironmentDto) {
  const { id } = initialData;
  return useQuery({
    queryKey: [KEY, "detail", id],
    queryFn: () => environmentsApi.get(id),
    initialData,
  }).data;
}

export function useHealthChecks(id: string) {
  return useQuery({
    queryKey: [KEY, "checks", id],
    queryFn: () => environmentsApi.listChecks(id),
  });
}

function useEnvironmentMutation<Input, Output>(
  mutationFn: (input: Input) => Promise<Output>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}

export const useSaveEnvironment = (id?: string) =>
  useEnvironmentMutation(({ componentId, ...data }: EnvironmentFormData) =>
    id
      ? environmentsApi.update(id, data)
      : environmentsApi.create({ componentId, ...data }),
  );

export const useCheckEnvironment = (id: string) =>
  useEnvironmentMutation(() => environmentsApi.check(id));

export const useCheckAllEnvironments = () =>
  useEnvironmentMutation(() => environmentsApi.checkAll());

export function useRemoveEnvironment(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => environmentsApi.remove(id),
    // The open page still shows this environment, which no longer exists.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY, "list"] }),
  });
}

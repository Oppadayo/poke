import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  ComponentDto,
  ProjectDto,
} from "@/modules/catalog/application/dtos/catalog-dtos";
import type { ItemState } from "@/modules/integrations/domain/git-provider";
import { apiRequest, toQuery } from "@/shared/api/api-client";
import type { Page } from "@/shared/types/page";
import type { RepositoryDto } from "../../application/dtos/repository-dtos";
import type { LinkRepositoryInput } from "../../application/schemas/repository-schemas";
import {
  repositoriesApi,
  type ActivityKind,
  type ImportRequest,
  type RepositoryListParams,
} from "../api/repositories-api";

const KEY = "repositories";

/** Saves provider requests, which are limited; syncing discards this cache. */
const PROVIDER_STALE_TIME = 60_000;

/** Largest page the catalog API returns. */
const MAX_OPTIONS = 100;

function useInvalidateRepositories() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [KEY] }),
      // Importing can create projects.
      queryClient.invalidateQueries({ queryKey: ["catalog"] }),
    ]);
}

export function useRepositories(params: RepositoryListParams) {
  return useQuery({
    queryKey: [KEY, "list", params],
    queryFn: () => repositoriesApi.list(params),
    placeholderData: keepPreviousData,
  });
}

/** Starts with the data rendered by the server and follows later changes. */
export function useRepository(initialData: RepositoryDto) {
  const { id } = initialData;
  return useQuery({
    queryKey: [KEY, "detail", id],
    queryFn: () => repositoriesApi.get(id),
    initialData,
  }).data;
}

export function useAvailableRepositories() {
  return useQuery({
    queryKey: [KEY, "available"],
    queryFn: repositoriesApi.listAvailable,
    staleTime: PROVIDER_STALE_TIME,
  });
}

export function useImportRepositories() {
  const onSettled = useInvalidateRepositories();
  return useMutation({
    mutationFn: (input: ImportRequest) => repositoriesApi.import(input),
    onSettled,
  });
}

export function useLinkRepository(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (link: LinkRepositoryInput) => repositoriesApi.link(id, link),
    onSuccess(repository) {
      queryClient.setQueryData([KEY, "detail", id], repository);
      return queryClient.invalidateQueries({ queryKey: [KEY, "list"] });
    },
  });
}

export function useRemoveRepository(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => repositoriesApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY, "list"] }),
  });
}

export function useActivity<K extends ActivityKind>(
  id: string,
  kind: K,
  page: number,
  state?: ItemState,
) {
  return useQuery({
    queryKey: [KEY, "activity", id, kind, page, state],
    queryFn: () => repositoriesApi.activity(id, kind, page, state),
    staleTime: PROVIDER_STALE_TIME,
    placeholderData: keepPreviousData,
  });
}

export function useLanguages(id: string) {
  return useQuery({
    queryKey: [KEY, "activity", id, "languages"],
    queryFn: () => repositoriesApi.languages(id),
    staleTime: PROVIDER_STALE_TIME,
  });
}

export function useReadme(id: string) {
  return useQuery({
    queryKey: [KEY, "activity", id, "readme"],
    queryFn: () => repositoriesApi.readme(id),
    staleTime: PROVIDER_STALE_TIME,
  });
}

export function useProjectOptions() {
  return useQuery({
    queryKey: ["catalog", "project-options"],
    queryFn: () =>
      apiRequest<Page<ProjectDto>>(
        `/api/projects?${toQuery({ pageSize: MAX_OPTIONS })}`,
      ),
  });
}

export function useComponentOptions(projectId: string) {
  return useQuery({
    queryKey: ["catalog", "component-options", projectId],
    queryFn: () =>
      apiRequest<Page<ComponentDto>>(
        `/api/components?${toQuery({ projectId, pageSize: MAX_OPTIONS })}`,
      ),
    enabled: Boolean(projectId),
  });
}

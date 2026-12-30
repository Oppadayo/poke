import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  componentsApi,
  projectsApi,
  type ComponentFormData,
  type ProjectFormData,
  type ProjectListParams,
} from "../api/catalog-api";

/** Project lists show component counts, so one key covers the whole module. */
const CATALOG_KEY = "catalog";

function useInvalidateCatalog() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: [CATALOG_KEY] });
}

export function useProjects(params: ProjectListParams) {
  return useQuery({
    queryKey: [CATALOG_KEY, "projects", params],
    queryFn: () => projectsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useSaveProject(id?: string) {
  const onSuccess = useInvalidateCatalog();
  return useMutation({
    mutationFn: (data: ProjectFormData) =>
      id ? projectsApi.update(id, data) : projectsApi.create(data),
    onSuccess,
  });
}

export function useDeleteProject(id: string) {
  const onSuccess = useInvalidateCatalog();
  return useMutation({ mutationFn: () => projectsApi.delete(id), onSuccess });
}

export function useComponents(projectId: string, page: number) {
  return useQuery({
    queryKey: [CATALOG_KEY, "components", projectId, page],
    queryFn: () => componentsApi.list(projectId, page),
    placeholderData: keepPreviousData,
  });
}

export function useSaveComponent(projectId: string, id?: string) {
  const onSuccess = useInvalidateCatalog();
  return useMutation({
    mutationFn: (data: ComponentFormData) =>
      id
        ? componentsApi.update(id, data)
        : componentsApi.create(projectId, data),
    onSuccess,
  });
}

export function useDeleteComponent() {
  const onSuccess = useInvalidateCatalog();
  return useMutation({
    mutationFn: (id: string) => componentsApi.delete(id),
    onSuccess,
  });
}

/** Projects to choose from in a form of any module. */
export function useProjectOptions() {
  return useQuery({
    queryKey: [CATALOG_KEY, "project-options"],
    queryFn: projectsApi.listOptions,
  });
}

export function useComponentOptions(projectId: string) {
  return useQuery({
    queryKey: [CATALOG_KEY, "component-options", projectId],
    queryFn: () => componentsApi.listOptions(projectId),
    enabled: Boolean(projectId),
  });
}

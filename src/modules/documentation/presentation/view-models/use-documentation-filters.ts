import { useProjectOptions } from "@/modules/catalog/presentation/hooks/use-catalog-queries";
import { getErrorMessage } from "@/shared/api/api-client";
import { useUrlFilters } from "@/shared/hooks/use-url-filters";
import { useDocumentationList } from "../hooks/use-documentation-queries";

export function useDocumentationFilters() {
  const filters = useUrlFilters();
  const { q, page } = filters;
  const projectId = filters.params.get("project") ?? "";
  const query = useDocumentationList({ q, projectId, page });

  return {
    data: query.data,
    errorMessage: query.isError ? getErrorMessage(query.error) : undefined,
    isUpdating: query.isPlaceholderData,
    hasFilters: Boolean(q || projectId),
    search: filters.search,
    projectId,
    projects: useProjectOptions().data?.items ?? [],
    retry: () => void query.refetch(),
    changeSearch: filters.changeSearch,
    changeProject: (id: string) => filters.change("project", id),
    changePage: (value: number) => filters.change("page", String(value)),
    clearFilters: () => filters.clear("project"),
  };
}

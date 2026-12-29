import { getErrorMessage } from "@/shared/api/api-client";
import { useUrlFilters } from "@/shared/hooks/use-url-filters";
import { projectStatuses } from "../../domain/entities/project";
import { useProjects } from "../hooks/use-catalog-queries";

export function useProjectList() {
  const filters = useUrlFilters();
  const { q, page } = filters;
  const status = projectStatuses.find(
    (item) => item === filters.params.get("status"),
  );
  const query = useProjects({ q, status, page });

  return {
    data: query.data,
    errorMessage: query.isError ? getErrorMessage(query.error) : undefined,
    isUpdating: query.isPlaceholderData,
    hasFilters: Boolean(q || status),
    search: filters.search,
    status: status ?? "",
    retry: () => void query.refetch(),
    changeSearch: filters.changeSearch,
    changeStatus: (value: string) => filters.change("status", value),
    changePage: (value: number) => filters.change("page", String(value)),
    clearFilters: () => filters.clear("status"),
  };
}

import { repositoryVisibilities } from "@/modules/integrations/domain/git-provider";
import { getErrorMessage } from "@/shared/api/api-client";
import { useUrlFilters } from "@/shared/hooks/use-url-filters";
import { useRepositories } from "../hooks/use-repository-queries";

export function useRepositoryList() {
  const filters = useUrlFilters();
  const { q, page, params } = filters;
  const visibility = repositoryVisibilities.find(
    (item) => item === params.get("visibility"),
  );
  const language = params.get("language") ?? "";
  const query = useRepositories({ q, visibility, language, page });

  return {
    data: query.data,
    errorMessage: query.isError ? getErrorMessage(query.error) : undefined,
    isUpdating: query.isPlaceholderData,
    hasFilters: Boolean(q || visibility || language),
    search: filters.search,
    visibility: visibility ?? "",
    language,
    retry: () => void query.refetch(),
    changeSearch: filters.changeSearch,
    changeFilter: (name: "visibility" | "language", value: string) =>
      filters.change(name, value),
    changePage: (value: number) => filters.change("page", String(value)),
    clearFilters: () => filters.clear("visibility", "language"),
  };
}

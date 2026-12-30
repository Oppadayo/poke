import { getErrorMessage } from "@/shared/api/api-client";
import { useUrlFilters } from "@/shared/hooks/use-url-filters";
import {
  environmentKinds,
  environmentStatuses,
} from "../../domain/environment";
import { useEnvironments } from "../hooks/use-environment-queries";

export function useEnvironmentList() {
  const filters = useUrlFilters();
  const { q, page, params } = filters;
  const kind = environmentKinds.find((item) => item === params.get("kind"));
  const status = environmentStatuses.find(
    (item) => item === params.get("status"),
  );
  const query = useEnvironments({ q, kind, status, page });

  return {
    data: query.data,
    errorMessage: query.isError ? getErrorMessage(query.error) : undefined,
    isUpdating: query.isPlaceholderData,
    hasFilters: Boolean(q || kind || status),
    search: filters.search,
    kind: kind ?? "",
    status: status ?? "",
    retry: () => void query.refetch(),
    changeSearch: filters.changeSearch,
    changeFilter: (name: "kind" | "status", value: string) =>
      filters.change(name, value),
    changePage: (value: number) => filters.change("page", String(value)),
    clearFilters: () => filters.clear("kind", "status"),
  };
}

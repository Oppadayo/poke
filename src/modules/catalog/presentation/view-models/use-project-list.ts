import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getErrorMessage } from "@/shared/api/api-client";
import { projectStatuses } from "../../domain/entities/project";
import { useProjects } from "../hooks/use-catalog-queries";

const SEARCH_DELAY = 250;

/** Filters live in the URL, so they survive a reload and can be shared. */
export function useProjectList() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const status = projectStatuses.find((item) => item === params.get("status"));
  const page = Math.max(1, Math.trunc(Number(params.get("page"))) || 1);
  const query = useProjects({ q, status, page });

  const [search, setSearch] = useState(q);
  const [committedSearch, setCommittedSearch] = useState(q);
  const [previousQ, setPreviousQ] = useState(q);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Follow the URL when something else changes it, but not our own typing.
  if (q !== previousQ) {
    setPreviousQ(q);
    if (q !== committedSearch) setSearch(q);
  }

  function updateUrl(changes: Record<string, string>) {
    const next = new URLSearchParams(window.location.search);
    next.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const suffix = next.size > 0 ? `?${next}` : "";
    window.history.replaceState(null, "", window.location.pathname + suffix);
  }

  function commitSearch(value: string) {
    setCommittedSearch(value);
    updateUrl({ q: value });
  }

  return {
    data: query.data,
    errorMessage: query.isError ? getErrorMessage(query.error) : undefined,
    isUpdating: query.isPlaceholderData,
    hasFilters: Boolean(q || status),
    search,
    status: status ?? "",
    retry: () => void query.refetch(),
    changeSearch(value: string) {
      setSearch(value);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => commitSearch(value), SEARCH_DELAY);
    },
    changeStatus: (value: string) => updateUrl({ status: value }),
    changePage: (value: number) => updateUrl({ page: String(value) }),
    clearFilters() {
      clearTimeout(timer.current);
      setSearch("");
      setCommittedSearch("");
      updateUrl({ q: "", status: "" });
    },
  };
}

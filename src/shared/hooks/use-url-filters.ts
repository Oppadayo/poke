import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const SEARCH_DELAY = 250;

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

/**
 * Filters live in the URL, so they survive a reload and can be shared. The
 * search text (`q`) waits for a pause in typing before changing it.
 */
export function useUrlFilters() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const [search, setSearch] = useState(q);
  const [committedSearch, setCommittedSearch] = useState(q);
  const [previousQ, setPreviousQ] = useState(q);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pendingSearch = useRef<string>(undefined);

  // Follow the URL when something else changes it, but not our own typing.
  if (q !== previousQ) {
    setPreviousQ(q);
    if (q !== committedSearch) setSearch(q);
  }

  const cancelSearch = useCallback(() => {
    clearTimeout(timer.current);
    pendingSearch.current = undefined;
  }, []);

  const commitSearch = useCallback(() => {
    const value = pendingSearch.current;
    if (value === undefined) return;
    cancelSearch();
    setCommittedSearch(value);
    updateUrl({ q: value });
  }, [cancelSearch]);

  // Saving the search after a link was followed would cancel the navigation.
  useEffect(() => {
    function onClick({ target }: MouseEvent) {
      if (target instanceof Element && target.closest("a[href]")) {
        commitSearch();
      }
    }
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      cancelSearch();
    };
  }, [cancelSearch, commitSearch]);

  return {
    params,
    q,
    page: Math.max(1, Math.trunc(Number(params.get("page"))) || 1),
    search,
    changeSearch(value: string) {
      setSearch(value);
      clearTimeout(timer.current);
      pendingSearch.current = value;
      timer.current = setTimeout(commitSearch, SEARCH_DELAY);
    },
    /** Changing any filter goes back to the first page. */
    change: (name: string, value: string) => updateUrl({ [name]: value }),
    clear(...names: string[]) {
      cancelSearch();
      setSearch("");
      setCommittedSearch("");
      updateUrl(Object.fromEntries(["q", ...names].map((name) => [name, ""])));
    },
  };
}

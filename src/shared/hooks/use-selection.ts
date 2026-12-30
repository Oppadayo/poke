import { useState } from "react";
import { clampPage } from "@/shared/types/page";

const PAGE_SIZE = 20;

export interface Selectable {
  id: string;
  isDisabled: boolean;
}

/** Selection over a complete list; it survives filtering and paging. */
export function useSelection<T extends Selectable>(matches: T[]) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [requestedPage, setPage] = useState(1);
  const total = matches.length;
  const page = clampPage({ page: requestedPage, pageSize: PAGE_SIZE }, total);
  const items = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const available = items.filter((item) => !item.isDisabled);

  function toggle(ids: string[], isSelected: boolean) {
    const next = new Set(selected);
    for (const id of ids) {
      if (isSelected) next.add(id);
      else next.delete(id);
    }
    setSelected(next);
  }

  return {
    list: { items, page, pageSize: PAGE_SIZE, total },
    setPage,
    selected,
    toggle,
    clear: () => setSelected(new Set()),
    hasAvailable: available.length > 0,
    isPageSelected:
      available.length > 0 && available.every(({ id }) => selected.has(id)),
    togglePage: (isSelected: boolean) =>
      toggle(
        available.map(({ id }) => id),
        isSelected,
      ),
  };
}

export type Selection<T extends Selectable> = ReturnType<
  typeof useSelection<T>
>;

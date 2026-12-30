"use client";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/form-controls";
import type { Page } from "@/shared/types/page";
import { EmptyState } from "./empty-state";
import { InlineError } from "./error-state";
import { Field } from "./field";
import { ListSkeleton } from "./list-skeleton";
import { Pagination } from "./pagination";

interface FilteredListProps<T> {
  list: {
    data: Page<T> | undefined;
    errorMessage: string | undefined;
    isUpdating: boolean;
    hasFilters: boolean;
    search: string;
    retry: () => void;
    changeSearch: (value: string) => void;
    changePage: (page: number) => void;
    clearFilters: () => void;
  };
  text: {
    search: string;
    searchPlaceholder: string;
    results: (total: number) => string;
    emptyTitle: string;
    emptyDescription: string;
    noResultsTitle: string;
    noResultsDescription: string;
    clearFilters: string;
  };
  filters: React.ReactNode;
  emptyAction: React.ReactNode;
  children: (items: T[]) => React.ReactNode;
}

/** Search, filters and every state of a paged list. */
export function FilteredList<T>({
  list,
  text,
  filters,
  emptyAction,
  children,
}: FilteredListProps<T>) {
  const { data, errorMessage } = list;

  if (errorMessage) {
    return <InlineError message={errorMessage} onRetry={list.retry} />;
  }
  if (data?.total === 0 && !list.hasFilters && !list.isUpdating) {
    return (
      <div className="border-t pt-4">
        <EmptyState
          title={text.emptyTitle}
          description={text.emptyDescription}
          action={emptyAction}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div role="search" className="flex flex-wrap items-end gap-4">
        <Field label={text.search} className="min-w-56 flex-1">
          {(control) => (
            <Input
              {...control}
              type="search"
              maxLength={100}
              placeholder={text.searchPlaceholder}
              value={list.search}
              onChange={(event) => list.changeSearch(event.target.value)}
            />
          )}
        </Field>
        {filters}
      </div>
      {!data ? (
        <ListSkeleton />
      ) : (
        <div aria-busy={list.isUpdating} className="space-y-6">
          <p role="status" className="text-xs text-muted-foreground">
            {text.results(data.total)}
          </p>
          {data.total === 0 ? (
            <EmptyState
              title={text.noResultsTitle}
              description={text.noResultsDescription}
              action={
                <Button variant="outline" onClick={list.clearFilters}>
                  {text.clearFilters}
                </Button>
              }
            />
          ) : (
            children(data.items)
          )}
          <Pagination data={data} onPageChange={list.changePage} />
        </div>
      )}
    </div>
  );
}

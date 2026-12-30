"use client";

import { getErrorMessage } from "@/shared/api/api-client";
import type { Page } from "@/shared/types/page";
import { InlineError } from "./error-state";
import { ListSkeleton } from "./list-skeleton";
import { Pagination } from "./pagination";
import { Section } from "./section";

interface PagedSectionProps<T> {
  id: string;
  title: string;
  empty: string;
  query: { data?: Page<T>; error: unknown; refetch: () => unknown };
  onPageChange: (page: number) => void;
  children: (item: T) => React.ReactNode;
}

/** Records of another module that belong to the current page. */
export function PagedSection<T extends { id: string }>({
  id,
  title,
  empty,
  query: { data, error, refetch },
  onPageChange,
  children,
}: PagedSectionProps<T>) {
  return (
    <Section id={id} title={title}>
      {error ? (
        <InlineError
          message={getErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      ) : !data ? (
        <ListSkeleton rows={1} />
      ) : data.total === 0 ? (
        <p className="text-muted-foreground">{empty}</p>
      ) : (
        <>
          <ul>
            {data.items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t py-3 first:border-t-0 first:pt-0"
              >
                {children(item)}
              </li>
            ))}
          </ul>
          <Pagination data={data} onPageChange={onPageChange} />
        </>
      )}
    </Section>
  );
}

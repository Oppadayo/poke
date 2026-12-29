"use client";

import Link from "next/link";
import { EmptyState } from "@/shared/components/common/empty-state";
import { InlineError } from "@/shared/components/common/error-state";
import { Field } from "@/shared/components/common/field";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { Pagination } from "@/shared/components/common/pagination";
import { Button } from "@/shared/components/ui/button";
import { Input, Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import { RepositoryTable } from "../components/repository-table";
import { useRepositoryList } from "../view-models/use-repository-list";

const text = messages.repositories;

export function RepositoryListView() {
  const list = useRepositoryList();
  const { data, errorMessage, hasFilters } = list;

  if (errorMessage) {
    return <InlineError message={errorMessage} onRetry={list.retry} />;
  }
  if (data?.total === 0 && !hasFilters && !list.isUpdating) {
    return (
      <div className="border-t pt-4">
        <EmptyState
          title={text.emptyTitle}
          description={text.emptyDescription}
          action={
            <Button asChild>
              <Link href="/repositories/import">{text.import.title}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  // Keeps the current choice listed even when no repository has it anymore.
  const languages = new Set(data?.languages);
  if (list.language) languages.add(list.language);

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
        <Field label={text.fields.visibility} className="w-36">
          {(control) => (
            <Select
              {...control}
              options={{ "": text.all, ...text.visibilities }}
              value={list.visibility}
              onChange={(event) =>
                list.changeFilter("visibility", event.target.value)
              }
            />
          )}
        </Field>
        <Field label={text.fields.language} className="w-36">
          {(control) => (
            <Select
              {...control}
              options={{
                "": text.all,
                ...Object.fromEntries([...languages].map((l) => [l, l])),
              }}
              value={list.language}
              onChange={(event) =>
                list.changeFilter("language", event.target.value)
              }
            />
          )}
        </Field>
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
            <RepositoryTable repositories={data.items} />
          )}
          <Pagination data={data} onPageChange={list.changePage} />
        </div>
      )}
    </div>
  );
}

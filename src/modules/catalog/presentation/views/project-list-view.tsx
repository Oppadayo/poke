"use client";

import Link from "next/link";
import { EmptyState } from "@/shared/components/common/empty-state";
import { InlineError } from "@/shared/components/common/error-state";
import { Field } from "@/shared/components/common/field";
import { Pagination } from "@/shared/components/common/pagination";
import { Button } from "@/shared/components/ui/button";
import { Input, Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { ProjectTable } from "../components/project-table";
import { useProjectList } from "../view-models/use-project-list";

const text = messages.catalog;

export function ProjectListView() {
  const list = useProjectList();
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
              <Link href="/catalog/new">{text.createProject}</Link>
            </Button>
          }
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
        <Field label={text.fields.status} className="w-40">
          {(control) => (
            <Select
              {...control}
              options={{ "": text.allStatuses, ...text.statuses }}
              value={list.status}
              onChange={(event) => list.changeStatus(event.target.value)}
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
            <ProjectTable projects={data.items} />
          )}
          <Pagination data={data} onPageChange={list.changePage} />
        </div>
      )}
    </div>
  );
}

import { EmptyState } from "@/shared/components/common/empty-state";
import { Field } from "@/shared/components/common/field";
import { SelectionList } from "@/shared/components/common/selection-list";
import { Input, Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import type { useImport } from "../view-models/use-import";

const text = messages.repositories;

export function AvailableRepositories({
  view,
}: {
  view: ReturnType<typeof useImport>;
}) {
  const { filter, selection } = view;
  const { list } = selection;
  return (
    <div className="space-y-6">
      <div role="search" className="flex flex-wrap items-end gap-4">
        <Field label={text.search} className="min-w-56 flex-1">
          {(control) => (
            <Input
              {...control}
              type="search"
              placeholder={text.searchPlaceholder}
              value={filter.q}
              onChange={(event) => view.changeFilter({ q: event.target.value })}
            />
          )}
        </Field>
        <Field label={text.fields.visibility} className="w-36">
          {(control) => (
            <Select
              {...control}
              options={{ "": text.all, ...text.visibilities }}
              value={filter.visibility}
              onChange={(event) =>
                view.changeFilter({ visibility: event.target.value })
              }
            />
          )}
        </Field>
      </div>
      <p role="status" className="text-xs text-muted-foreground">
        {text.results(list.total)}
      </p>
      {list.total === 0 ? (
        <EmptyState
          title={text.noResultsTitle}
          description={text.noResultsDescription}
        />
      ) : (
        <SelectionList
          selection={selection}
          disabledLabel={text.import.imported}
        />
      )}
    </div>
  );
}

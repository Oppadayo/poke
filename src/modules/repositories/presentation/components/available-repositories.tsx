import { EmptyState } from "@/shared/components/common/empty-state";
import { Field } from "@/shared/components/common/field";
import { Pagination } from "@/shared/components/common/pagination";
import { Input, Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import type { useImport } from "../view-models/use-import";

const text = messages.repositories;
const checkboxStyles = "mt-0.5 size-4 shrink-0 accent-primary";

export function AvailableRepositories({
  view,
}: {
  view: ReturnType<typeof useImport>;
}) {
  const { list, filter, selected } = view;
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
        <div>
          {view.hasSelectable && (
            <label className="flex min-h-10 w-fit cursor-pointer items-start gap-3 py-2.5 font-medium">
              <input
                type="checkbox"
                className={checkboxStyles}
                checked={view.isPageSelected}
                onChange={(event) => view.togglePage(event.target.checked)}
              />
              {text.import.selectPage}
            </label>
          )}
          <ul>
            {list.items.map((item) => (
              <li key={item.externalId} className="border-t">
                <label className="flex cursor-pointer items-start gap-3 py-3 has-disabled:cursor-default">
                  <input
                    type="checkbox"
                    className={checkboxStyles}
                    disabled={item.isImported}
                    checked={selected.has(item.fullName)}
                    onChange={(event) =>
                      view.toggle([item.fullName], event.target.checked)
                    }
                  />
                  <span className="min-w-0 flex-1">
                    <span className="font-medium wrap-anywhere">
                      {item.fullName}
                    </span>
                    <span className="mt-1 block truncate text-muted-foreground">
                      {[
                        text.visibilities[item.visibility],
                        item.language,
                        item.description,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  {item.isImported && (
                    <span className="shrink-0 text-muted-foreground">
                      {text.import.imported}
                    </span>
                  )}
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Pagination
        data={list}
        onPageChange={(page) => view.changeFilter({ page })}
      />
    </div>
  );
}

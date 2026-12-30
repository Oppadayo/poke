import { messages } from "@/shared/i18n";
import type { Selectable, Selection } from "@/shared/hooks/use-selection";
import { Pagination } from "./pagination";

const checkboxStyles = "mt-0.5 size-4 shrink-0 accent-primary";

export interface SelectableItem extends Selectable {
  label: string;
  detail?: string;
}

interface SelectionListProps {
  selection: Selection<SelectableItem>;
  /** Explains why an item cannot be selected. */
  disabledLabel: string;
}

export function SelectionList({
  selection,
  disabledLabel,
}: SelectionListProps) {
  const { list, selected } = selection;
  return (
    <div className="space-y-6">
      <div>
        {selection.hasAvailable && (
          <label className="flex min-h-10 w-fit cursor-pointer items-start gap-3 py-2.5 font-medium">
            <input
              type="checkbox"
              className={checkboxStyles}
              checked={selection.isPageSelected}
              onChange={(event) => selection.togglePage(event.target.checked)}
            />
            {messages.actions.selectPage}
          </label>
        )}
        <ul>
          {list.items.map(({ id, label, detail, isDisabled }) => (
            <li key={id} className="border-t">
              <label className="flex cursor-pointer items-start gap-3 py-3 has-disabled:cursor-default">
                <input
                  type="checkbox"
                  className={checkboxStyles}
                  disabled={isDisabled}
                  checked={selected.has(id)}
                  onChange={(event) =>
                    selection.toggle([id], event.target.checked)
                  }
                />
                <span className="min-w-0 flex-1">
                  <span className="font-medium wrap-anywhere">{label}</span>
                  {detail && (
                    <span className="mt-1 block truncate text-muted-foreground">
                      {detail}
                    </span>
                  )}
                </span>
                {isDisabled && (
                  <span className="shrink-0 text-muted-foreground">
                    {disabledLabel}
                  </span>
                )}
              </label>
            </li>
          ))}
        </ul>
      </div>
      <Pagination data={list} onPageChange={selection.setPage} />
    </div>
  );
}

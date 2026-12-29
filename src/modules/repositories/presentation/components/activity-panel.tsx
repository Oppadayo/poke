import { useState } from "react";
import { ProviderError } from "@/modules/integrations/presentation/components/provider-error";
import {
  itemStates,
  type ItemState,
} from "@/modules/integrations/domain/git-provider";
import { Field } from "@/shared/components/common/field";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { Button } from "@/shared/components/ui/button";
import { Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import type { ActivityItems, ActivityKind } from "../api/repositories-api";
import { useActivity } from "../hooks/use-repository-queries";

const text = messages.repositories;

interface ActivityPanelProps<K extends ActivityKind> {
  repositoryId: string;
  kind: K;
  filterByState?: boolean;
  /** Content of each row. */
  children: (item: ActivityItems[K]) => React.ReactNode;
}

/** One list read from the provider. The total is unknown, only the next page. */
export function ActivityPanel<K extends ActivityKind>({
  repositoryId,
  kind,
  filterByState = false,
  children,
}: ActivityPanelProps<K>) {
  const [page, setPage] = useState(1);
  const [state, setState] = useState<ItemState>("open");
  const { data, error, refetch, isPlaceholderData } = useActivity(
    repositoryId,
    kind,
    page,
    filterByState ? state : undefined,
  );

  return (
    <div className="space-y-6">
      {filterByState && (
        <Field label={text.state} className="w-36">
          {(control) => (
            <Select
              {...control}
              options={text.stateFilters}
              value={state}
              onChange={(event) => {
                const value = event.target.value;
                setState(itemStates.find((item) => item === value) ?? "open");
                setPage(1);
              }}
            />
          )}
        </Field>
      )}
      {error ? (
        <ProviderError error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <ListSkeleton rows={6} />
      ) : (
        <div aria-busy={isPlaceholderData}>
          {data.items.length === 0 ? (
            <p className="text-muted-foreground">{text.empty[kind]}</p>
          ) : (
            <ul>
              {data.items.map((item, index) => (
                <li
                  key={index}
                  className="border-t py-3 first:border-t-0 first:pt-0"
                >
                  {children(item)}
                </li>
              ))}
            </ul>
          )}
          {(page > 1 || data.hasNext) && (
            <nav
              aria-label={messages.actions.pagination}
              className="flex items-center justify-between gap-4 border-t pt-4"
            >
              <Button
                variant="outline"
                disabled={page <= 1 || isPlaceholderData}
                onClick={() => setPage(page - 1)}
              >
                {messages.actions.previous}
              </Button>
              <span className="text-muted-foreground">
                {messages.actions.page(page)}
              </span>
              <Button
                variant="outline"
                disabled={!data.hasNext || isPlaceholderData}
                onClick={() => setPage(page + 1)}
              >
                {messages.actions.next}
              </Button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}

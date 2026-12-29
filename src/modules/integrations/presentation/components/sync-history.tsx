import { DateText } from "@/shared/components/common/date-text";
import { messages } from "@/shared/i18n";
import type { SyncDto } from "../../application/integration-dtos";
import { SyncIndicator } from "./integration-indicator";

const text = messages.integrations.sync;

/** The stored message is an error code or the names of what failed. */
function describeError(message: string) {
  return (
    messages.errors.codes[message] ??
    (message === "internal_error"
      ? messages.errors.generic
      : text.failedRepositories(message))
  );
}

export function SyncHistory({ syncs }: { syncs: SyncDto[] }) {
  if (syncs.length === 0) {
    return <p className="text-muted-foreground">{text.emptyHistory}</p>;
  }
  return (
    <table className="w-full text-left">
      <thead className="text-xs text-muted-foreground">
        <tr>
          <th scope="col" className="pr-4 pb-2 font-normal">
            {text.startedAt}
          </th>
          <th scope="col" className="pr-4 pb-2 font-normal">
            {text.status}
          </th>
          <th
            scope="col"
            className="hidden pb-2 text-right font-normal sm:table-cell"
          >
            {text.records}
          </th>
        </tr>
      </thead>
      <tbody>
        {syncs.map((sync) => (
          <tr key={sync.id} className="border-t align-top">
            <td className="py-3 pr-4">
              <DateText value={sync.startedAt} withTime />
            </td>
            <td className="py-3 pr-4">
              <SyncIndicator status={sync.status} />
              {sync.errorMessage && (
                <p className="mt-1 max-w-[65ch] wrap-anywhere text-muted-foreground">
                  {describeError(sync.errorMessage)}
                </p>
              )}
            </td>
            <td className="hidden py-3 text-right tabular-nums sm:table-cell">
              {sync.recordsProcessed}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

"use client";

import { getErrorMessage } from "@/shared/api/api-client";
import { DateText } from "@/shared/components/common/date-text";
import { InlineError } from "@/shared/components/common/error-state";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { messages } from "@/shared/i18n";
import { useHealthChecks } from "../hooks/use-environment-queries";
import {
  describeCheck,
  EnvironmentStatusIndicator,
} from "./environment-status";

const text = messages.environments;

export function HealthHistory({ environmentId }: { environmentId: string }) {
  const { data, error, refetch } = useHealthChecks(environmentId);

  if (error) {
    return (
      <InlineError
        message={getErrorMessage(error)}
        onRetry={() => void refetch()}
      />
    );
  }
  if (!data) return <ListSkeleton />;
  if (data.items.length === 0) {
    return <p className="text-muted-foreground">{text.emptyHistory}</p>;
  }

  return (
    <table className="w-full text-left">
      <thead className="text-xs text-muted-foreground">
        <tr>
          <th scope="col" className="pr-4 pb-2 font-normal">
            {text.checkedAt}
          </th>
          <th scope="col" className="pb-2 font-normal">
            {text.result}
          </th>
        </tr>
      </thead>
      <tbody>
        {data.items.map((check) => (
          <tr key={check.id} className="border-t align-top">
            <td className="py-3 pr-4">
              <DateText value={check.checkedAt} withTime />
            </td>
            <td className="py-3">
              <EnvironmentStatusIndicator status={check.status} />
              <p className="mt-1 max-w-[65ch] wrap-anywhere text-muted-foreground">
                {describeCheck(check)}
              </p>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

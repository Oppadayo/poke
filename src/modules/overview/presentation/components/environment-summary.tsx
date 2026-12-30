import Link from "next/link";
import type { Environment } from "@/modules/environments/domain/environment";
import { EnvironmentLink } from "@/modules/environments/presentation/components/environment-link";
import { describeCheck } from "@/modules/environments/presentation/components/environment-status";
import { EmptyState } from "@/shared/components/common/empty-state";
import { IndicatorList } from "@/shared/components/common/indicator-list";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

const text = messages.environments;

interface EnvironmentSummaryProps {
  summary: {
    total: number;
    byStatus: Record<Environment["status"], number>;
    down: Environment[];
  };
}

export function EnvironmentSummary({
  summary: { total, byStatus, down },
}: EnvironmentSummaryProps) {
  if (total === 0) {
    return (
      <EmptyState
        title={text.emptyTitle}
        description={text.emptyDescription}
        action={
          <Button asChild>
            <Link href="/environments/new">{text.save}</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <IndicatorList
        items={[
          [text.summary.total, total],
          [text.statuses.up, byStatus.up],
          [text.statuses.down, byStatus.down],
          [text.statuses.blocked, byStatus.blocked],
          [text.statuses.unchecked, byStatus.unchecked],
        ]}
      />
      {down.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs text-muted-foreground">
            {text.summary.down}
          </h3>
          <ul>
            {down.map((environment) => (
              <li key={environment.id} className="border-t py-3">
                <EnvironmentLink environment={environment} />
                <span className="ml-3 text-muted-foreground">
                  {environment.project.name} / {environment.component.name}
                </span>
                {environment.latestCheck && (
                  <p className="mt-1 text-muted-foreground">
                    {describeCheck(environment.latestCheck)}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

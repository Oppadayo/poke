import { appVersion } from "@/core/config/app-version";
import type { SystemHealth } from "@/core/health/get-system-health";
import { StatusIndicator } from "@/shared/components/common/status-indicator";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { messages } from "@/shared/i18n";

const text = messages.overview.system;

function SystemDetails({ database }: { database: React.ReactNode }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      <div>
        <dt className="text-xs text-muted-foreground">{text.database}</dt>
        <dd className="mt-1 min-h-5">{database}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted-foreground">{text.version}</dt>
        <dd className="mt-1 font-mono">{appVersion}</dd>
      </div>
    </dl>
  );
}

export function SystemStatus({ health }: { health: SystemHealth }) {
  const isUp = health.checks.database === "up";
  return (
    <SystemDetails
      database={
        <>
          <StatusIndicator tone={isUp ? "success" : "danger"}>
            {isUp ? text.up : text.down}
          </StatusIndicator>
          {!isUp && (
            <p className="mt-1 text-muted-foreground">{text.downHint}</p>
          )}
        </>
      }
    />
  );
}

export function SystemStatusSkeleton() {
  return (
    <SystemDetails
      database={
        <div role="status">
          <span className="sr-only">{text.loading}</span>
          <Skeleton aria-hidden className="h-5 w-24" />
        </div>
      }
    />
  );
}

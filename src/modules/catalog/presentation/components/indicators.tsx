import { StatusIndicator } from "@/shared/components/common/status-indicator";
import { messages } from "@/shared/i18n";
import type { ComponentLifecycle } from "../../domain/entities/component";
import type { ProjectStatus } from "../../domain/entities/project";

const statusTones = {
  active: "success",
  paused: "warning",
  archived: "neutral",
} as const;

const lifecycleTones = {
  experimental: "warning",
  production: "success",
  deprecated: "neutral",
} as const;

export function ProjectStatusIndicator({ status }: { status: ProjectStatus }) {
  return (
    <StatusIndicator tone={statusTones[status]}>
      {messages.catalog.statuses[status]}
    </StatusIndicator>
  );
}

export function LifecycleIndicator({
  lifecycle,
}: {
  lifecycle: ComponentLifecycle;
}) {
  return (
    <StatusIndicator tone={lifecycleTones[lifecycle]}>
      {messages.catalog.lifecycles[lifecycle]}
    </StatusIndicator>
  );
}

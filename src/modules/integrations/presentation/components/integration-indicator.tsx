import { StatusIndicator } from "@/shared/components/common/status-indicator";
import { messages } from "@/shared/i18n";
import type { IntegrationStatusDto } from "../../application/integration-dtos";
import type { SyncStatus } from "../../domain/integration";

const statusTones = {
  connected: "success",
  disconnected: "neutral",
  unauthorized: "danger",
  missing: "neutral",
} as const;

const syncTones = {
  running: "neutral",
  success: "success",
  partial: "warning",
  failed: "danger",
} as const;

export function IntegrationIndicator({
  status: { isConfigured, integration },
}: {
  status: IntegrationStatusDto;
}) {
  const status = isConfigured
    ? (integration?.status ?? "disconnected")
    : "missing";
  return (
    <StatusIndicator tone={statusTones[status]}>
      {messages.integrations.statuses[status]}
    </StatusIndicator>
  );
}

export function SyncIndicator({ status }: { status: SyncStatus }) {
  return (
    <StatusIndicator tone={syncTones[status]}>
      {messages.integrations.sync.statuses[status]}
    </StatusIndicator>
  );
}

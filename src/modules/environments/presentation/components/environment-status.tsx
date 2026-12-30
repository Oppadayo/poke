import { StatusIndicator } from "@/shared/components/common/status-indicator";
import { messages } from "@/shared/i18n";
import type { EnvironmentStatus, ProbeResult } from "../../domain/environment";

const text = messages.environments;

const tones = {
  unchecked: "neutral",
  up: "success",
  down: "danger",
  blocked: "warning",
} as const;

export function EnvironmentStatusIndicator({
  status,
}: {
  status: EnvironmentStatus;
}) {
  return (
    <StatusIndicator tone={tones[status]}>
      {text.statuses[status]}
    </StatusIndicator>
  );
}

/** What the server answered, or why there was no answer. */
export function describeCheck({
  errorCode,
  httpStatus,
  latencyMs,
}: ProbeResult): string {
  if (httpStatus !== null) return text.responded(httpStatus, latencyMs ?? 0);
  return text.errors[errorCode ?? ""] ?? text.errors.connection_error;
}

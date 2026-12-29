import type { PipelineStatus } from "@/modules/integrations/domain/git-provider";
import { StatusIndicator } from "@/shared/components/common/status-indicator";
import { messages } from "@/shared/i18n";

const tones = {
  success: "success",
  failure: "danger",
  running: "warning",
  neutral: "neutral",
  none: "neutral",
} as const;

export function PipelineIndicator({
  status,
}: {
  status: PipelineStatus | null;
}) {
  const key = status ?? "none";
  return (
    <StatusIndicator tone={tones[key]}>
      {messages.repositories.pipelines[key]}
    </StatusIndicator>
  );
}

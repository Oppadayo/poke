import Link from "next/link";
import { ApiError, getErrorMessage } from "@/shared/api/api-client";
import { EmptyState } from "@/shared/components/common/empty-state";
import { InlineError } from "@/shared/components/common/error-state";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

const CONNECTION_ERRORS = [
  "integration_not_configured",
  "integration_not_connected",
  "provider_unauthorized",
];

/** Trying again only helps once the connection itself is working. */
export function ProviderError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const message = getErrorMessage(error);
  if (!(error instanceof ApiError) || !CONNECTION_ERRORS.includes(error.code)) {
    return <InlineError message={message} onRetry={onRetry} />;
  }
  return (
    <EmptyState
      title={messages.repositories.summary.connectTitle}
      description={message}
      action={
        <Button asChild>
          <Link href="/settings/integrations/github">
            {messages.repositories.summary.connect}
          </Link>
        </Button>
      }
    />
  );
}

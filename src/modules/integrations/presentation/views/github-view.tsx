"use client";

import { getErrorMessage } from "@/shared/api/api-client";
import { InlineError } from "@/shared/components/common/error-state";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { Section } from "@/shared/components/common/section";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import { GitHubConnection } from "../components/github-connection";
import { SyncButton } from "../components/sync-button";
import { SyncHistory } from "../components/sync-history";
import { TokenSetup } from "../components/token-setup";
import { useIntegrationStatus } from "../hooks/use-integration";

const text = messages.integrations;

export function GitHubView() {
  const { data, error, refetch } = useIntegrationStatus();

  if (error) {
    return (
      <InlineError
        message={getErrorMessage(error)}
        onRetry={() => void refetch()}
      />
    );
  }
  if (!data) return <ListSkeleton />;
  return (
    <>
      <Section id="connection" title={text.github.connection}>
        {data.isConfigured ? (
          <GitHubConnection status={data} />
        ) : (
          <div className="space-y-6">
            <TokenSetup />
            <Button variant="outline" onClick={() => void refetch()}>
              {text.github.checkAgain}
            </Button>
          </div>
        )}
      </Section>
      {data.integration && (
        <Section
          id="sync-history"
          title={text.sync.history}
          action={<SyncButton />}
        >
          <SyncHistory syncs={data.syncs} />
        </Section>
      )}
    </>
  );
}

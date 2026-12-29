"use client";

import Link from "next/link";
import { getErrorMessage } from "@/shared/api/api-client";
import { InlineError } from "@/shared/components/common/error-state";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { Section } from "@/shared/components/common/section";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import { IntegrationIndicator } from "../components/integration-indicator";
import { useIntegrationStatus } from "../hooks/use-integration";

const text = messages.integrations;

export function IntegrationListView() {
  const { data, error, refetch } = useIntegrationStatus();
  return (
    <Section
      id="github"
      title="GitHub"
      action={
        <Button asChild variant="outline">
          <Link href="/settings/integrations/github">{text.configure}</Link>
        </Button>
      }
    >
      <p className="mb-3 max-w-[65ch] text-muted-foreground">
        {text.github.description}
      </p>
      {error ? (
        <InlineError
          message={getErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      ) : data ? (
        <IntegrationIndicator status={data} />
      ) : (
        <ListSkeleton rows={1} />
      )}
    </Section>
  );
}

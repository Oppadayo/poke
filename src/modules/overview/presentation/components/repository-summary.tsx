import Link from "next/link";
import type { IntegrationStatus } from "@/modules/integrations/domain/integration";
import type { RepositorySummary as Summary } from "@/modules/repositories/domain/repository";
import { RepositoryLink } from "@/modules/repositories/presentation/components/repository-link";
import { DateText } from "@/shared/components/common/date-text";
import { EmptyState } from "@/shared/components/common/empty-state";
import { ExternalLink } from "@/shared/components/common/external-link";
import { IndicatorList } from "@/shared/components/common/indicator-list";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

const text = messages.repositories;

function SummaryList({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-2 text-xs text-muted-foreground">{title}</h3>
      <ul>{children}</ul>
    </div>
  );
}

const rowStyles =
  "flex items-baseline justify-between gap-4 border-t py-3 [&>:last-child]:shrink-0";

export function RepositorySummary({
  summary,
  status,
}: {
  summary: Summary;
  status: IntegrationStatus | undefined;
}) {
  if (summary.total === 0) {
    const isConnected = status === "connected";
    return (
      <EmptyState
        title={isConnected ? text.emptyTitle : text.summary.connectTitle}
        description={
          isConnected ? text.emptyDescription : text.summary.connectDescription
        }
        action={
          <Button asChild>
            <Link
              href={
                isConnected
                  ? "/repositories/import"
                  : "/settings/integrations/github"
              }
            >
              {isConnected ? text.import.title : text.summary.connect}
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      {status === "unauthorized" && (
        <p className="text-destructive">{text.summary.unauthorized}</p>
      )}
      <IndicatorList
        items={[
          [text.summary.total, summary.total],
          [text.fields.openPullRequests, summary.openPullRequests],
          [text.fields.openIssues, summary.openIssues],
          [text.summary.failingPipelines, summary.failingPipelines.length],
        ]}
      />
      {summary.failingPipelines.length > 0 && (
        <SummaryList title={text.summary.failingPipelines}>
          {summary.failingPipelines.map((repository) => (
            <li key={repository.id} className={rowStyles}>
              <RepositoryLink repository={repository} />
              <span className="font-mono text-xs">
                {repository.defaultBranch}
              </span>
            </li>
          ))}
        </SummaryList>
      )}
      {summary.latestCommits.length > 0 && (
        <SummaryList title={text.summary.latestCommits}>
          {summary.latestCommits.map(
            ({ id, name, latestCommit }) =>
              latestCommit && (
                <li key={id} className={rowStyles}>
                  <span className="min-w-0 wrap-anywhere">
                    <ExternalLink href={latestCommit.url}>
                      {latestCommit.message || latestCommit.sha.slice(0, 7)}
                    </ExternalLink>
                    <span className="block text-muted-foreground">{name}</span>
                  </span>
                  <span className="text-muted-foreground">
                    {latestCommit.committedAt && (
                      <DateText value={latestCommit.committedAt} />
                    )}
                  </span>
                </li>
              ),
          )}
        </SummaryList>
      )}
      {summary.recentlyPushed.length > 0 && (
        <SummaryList title={text.summary.recentlyPushed}>
          {summary.recentlyPushed.map((repository) => (
            <li key={repository.id} className={rowStyles}>
              <RepositoryLink repository={repository} />
              <span className="text-muted-foreground">
                {repository.lastPushAt && (
                  <DateText value={repository.lastPushAt.toISOString()} />
                )}
              </span>
            </li>
          ))}
        </SummaryList>
      )}
      {summary.languages.length > 0 && (
        <SummaryList title={text.summary.languages}>
          {summary.languages.map(({ name, count }) => (
            <li key={name} className={rowStyles}>
              <span>{name}</span>
              <span className="text-muted-foreground tabular-nums">
                {text.results(count)}
              </span>
            </li>
          ))}
        </SummaryList>
      )}
    </div>
  );
}

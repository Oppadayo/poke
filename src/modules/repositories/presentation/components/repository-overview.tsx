import Link from "next/link";
import { ProviderError } from "@/modules/integrations/presentation/components/provider-error";
import { DateText } from "@/shared/components/common/date-text";
import { DetailList } from "@/shared/components/common/detail-list";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { messages } from "@/shared/i18n";
import type { RepositoryDto } from "../../application/dtos/repository-dtos";
import { useLanguages } from "../hooks/use-repository-queries";
import { CommitRow } from "./activity-rows";
import { PipelineIndicator } from "./pipeline-indicator";

const text = messages.repositories;
const percent = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  maximumFractionDigits: 1,
});

function Languages({ repositoryId }: { repositoryId: string }) {
  const { data, error, refetch } = useLanguages(repositoryId);
  if (error) {
    return <ProviderError error={error} onRetry={() => void refetch()} />;
  }
  if (!data) return <ListSkeleton rows={1} />;
  if (data.length === 0) {
    return <p className="text-muted-foreground">{text.noLanguages}</p>;
  }
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2">
      {data.map(({ name, share }) => (
        <li key={name}>
          {name}{" "}
          <span className="text-muted-foreground tabular-nums">
            {percent.format(share)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function RepositoryOverview({
  repository,
}: {
  repository: RepositoryDto;
}) {
  const { fields, none, unknown } = text;
  const { project, component, latestCommit } = repository;
  const date = (value: string | null) =>
    value ? <DateText value={value} withTime /> : none;

  return (
    <div className="space-y-10">
      <DetailList
        items={[
          [
            fields.pipeline,
            <PipelineIndicator
              key="pipeline"
              status={repository.pipelineStatus}
            />,
          ],
          [
            fields.project,
            project ? (
              <Link
                href={`/catalog/${project.slug}`}
                className="underline decoration-input underline-offset-4 hover:decoration-foreground"
              >
                {[project.name, component?.name].filter(Boolean).join(" / ")}
              </Link>
            ) : (
              none
            ),
          ],
          [fields.openPullRequests, repository.openPullRequests ?? unknown],
          [fields.openIssues, repository.openIssues],
          [
            fields.defaultBranch,
            <span key="branch" className="font-mono">
              {repository.defaultBranch}
            </span>,
          ],
          [fields.visibility, text.visibilities[repository.visibility]],
          [fields.stars, repository.stars],
          [fields.forks, repository.forks],
          [fields.lastPush, date(repository.lastPushAt)],
          [fields.lastSync, date(repository.lastSyncAt)],
        ]}
      />
      <section aria-labelledby="repository-languages">
        <h2 id="repository-languages" className="mb-3 font-semibold">
          {text.languages}
        </h2>
        <Languages repositoryId={repository.id} />
      </section>
      {latestCommit && (
        <section aria-labelledby="repository-latest-commit">
          <h2 id="repository-latest-commit" className="mb-3 font-semibold">
            {fields.latestCommit}
          </h2>
          <CommitRow commit={latestCommit} />
        </section>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { getErrorMessage } from "@/shared/api/api-client";
import { InlineError } from "@/shared/components/common/error-state";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { Pagination } from "@/shared/components/common/pagination";
import { Section } from "@/shared/components/common/section";
import { messages } from "@/shared/i18n";
import { useRepositories } from "../hooks/use-repository-queries";
import { PipelineIndicator } from "./pipeline-indicator";
import { RepositoryLink } from "./repository-link";

const text = messages.repositories.projectSection;

/** Repositories linked to a project, shown on the catalog page. */
export function ProjectRepositories({ projectId }: { projectId: string }) {
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useRepositories({ projectId, page });

  return (
    <Section id="project-repositories" title={text.title}>
      {error ? (
        <InlineError
          message={getErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      ) : !data ? (
        <ListSkeleton rows={1} />
      ) : data.total === 0 ? (
        <p className="text-muted-foreground">{text.empty}</p>
      ) : (
        <>
          <ul>
            {data.items.map((repository) => (
              <li
                key={repository.id}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t py-3 first:border-t-0 first:pt-0"
              >
                <span className="min-w-0">
                  <RepositoryLink repository={repository} />
                  {repository.component && (
                    <span className="ml-3 text-muted-foreground">
                      {repository.component.name}
                    </span>
                  )}
                </span>
                <PipelineIndicator status={repository.pipelineStatus} />
              </li>
            ))}
          </ul>
          <Pagination data={data} onPageChange={setPage} />
        </>
      )}
    </Section>
  );
}

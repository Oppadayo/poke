"use client";

import { useState } from "react";
import { PagedSection } from "@/shared/components/common/paged-section";
import { messages } from "@/shared/i18n";
import { useRepositories } from "../hooks/use-repository-queries";
import { PipelineIndicator } from "./pipeline-indicator";
import { RepositoryLink } from "./repository-link";

/** Repositories linked to a project, shown on the catalog page. */
export function ProjectRepositories({ projectId }: { projectId: string }) {
  const [page, setPage] = useState(1);
  return (
    <PagedSection
      {...messages.repositories.projectSection}
      id="project-repositories"
      query={useRepositories({ projectId, page })}
      onPageChange={setPage}
    >
      {(repository) => (
        <>
          <span className="min-w-0">
            <RepositoryLink repository={repository} />
            {repository.component && (
              <span className="ml-3 text-muted-foreground">
                {repository.component.name}
              </span>
            )}
          </span>
          <PipelineIndicator status={repository.pipelineStatus} />
        </>
      )}
    </PagedSection>
  );
}

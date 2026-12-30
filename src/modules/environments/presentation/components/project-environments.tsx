"use client";

import { useState } from "react";
import { PagedSection } from "@/shared/components/common/paged-section";
import { messages } from "@/shared/i18n";
import { useEnvironments } from "../hooks/use-environment-queries";
import { EnvironmentLink } from "./environment-link";
import { EnvironmentStatusIndicator } from "./environment-status";

const text = messages.environments;

/** Environments of the components of a project, shown on the catalog page. */
export function ProjectEnvironments({ projectId }: { projectId: string }) {
  const [page, setPage] = useState(1);
  return (
    <PagedSection
      {...text.projectSection}
      id="project-environments"
      query={useEnvironments({ projectId, page })}
      onPageChange={setPage}
    >
      {(environment) => (
        <>
          <span className="min-w-0">
            <EnvironmentLink environment={environment} />
            <span className="ml-3 text-muted-foreground">
              {environment.component.name}, {text.kinds[environment.kind]}
            </span>
          </span>
          <EnvironmentStatusIndicator status={environment.status} />
        </>
      )}
    </PagedSection>
  );
}

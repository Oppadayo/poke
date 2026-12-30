"use client";

import { useState } from "react";
import { PagedSection } from "@/shared/components/common/paged-section";
import { RecordLink } from "@/shared/components/common/record-link";
import { messages } from "@/shared/i18n";
import { useDocumentationList } from "../hooks/use-documentation-queries";

/** Documents of a project, shown on the catalog page. */
export function ProjectDocumentation({ projectId }: { projectId: string }) {
  const [page, setPage] = useState(1);
  return (
    <PagedSection
      {...messages.documentation.projectSection}
      id="project-documentation"
      query={useDocumentationList({ projectId, page })}
      onPageChange={setPage}
    >
      {({ id, title, component }) => (
        <>
          <RecordLink href={`/documentation/${id}`}>{title}</RecordLink>
          <span className="text-muted-foreground">
            {component?.name ?? messages.documentation.wholeProject}
          </span>
        </>
      )}
    </PagedSection>
  );
}

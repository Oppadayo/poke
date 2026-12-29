import { DateText } from "@/shared/components/common/date-text";
import { PageHeader } from "@/shared/components/common/page-header";
import { Section } from "@/shared/components/common/section";
import { messages } from "@/shared/i18n";
import type { ProjectDto } from "../../application/dtos/catalog-dtos";
import { ComponentManager } from "../components/component-manager";
import { ProjectStatusIndicator } from "../components/indicators";
import { ProjectActions } from "../components/project-actions";

const { fields, details, noDescription } = messages.catalog;

export function ProjectDetailView({ project }: { project: ProjectDto }) {
  const items = [
    [fields.status, <ProjectStatusIndicator key="s" status={project.status} />],
    [
      fields.slug,
      <span key="i" className="font-mono break-all">
        {project.slug}
      </span>,
    ],
    [fields.createdAt, <DateText key="c" value={project.createdAt} />],
    [fields.updatedAt, <DateText key="u" value={project.updatedAt} />],
  ] as const;

  return (
    <>
      <PageHeader
        title={project.name}
        description={project.description ?? noDescription}
        actions={<ProjectActions project={project} />}
      />
      <Section id="project-details" title={details}>
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {items.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <ComponentManager projectId={project.id} />
    </>
  );
}

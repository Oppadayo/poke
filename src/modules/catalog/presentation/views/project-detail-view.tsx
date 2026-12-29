import { DateText } from "@/shared/components/common/date-text";
import { DetailList } from "@/shared/components/common/detail-list";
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
  ] satisfies [string, React.ReactNode][];

  return (
    <>
      <PageHeader
        title={project.name}
        description={project.description ?? noDescription}
        actions={<ProjectActions project={project} />}
      />
      <Section id="project-details" title={details}>
        <DetailList items={items} />
      </Section>
      <ComponentManager projectId={project.id} />
    </>
  );
}

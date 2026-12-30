import { DateText } from "@/shared/components/common/date-text";
import { DetailList } from "@/shared/components/common/detail-list";
import { ExternalLink } from "@/shared/components/common/external-link";
import { MarkdownText } from "@/shared/components/common/markdown-text";
import { PageHeader } from "@/shared/components/common/page-header";
import { RecordLink } from "@/shared/components/common/record-link";
import { Section } from "@/shared/components/common/section";
import { messages } from "@/shared/i18n";
import type { DocumentationDto } from "../../application/documentation-dtos";
import { withoutTitle } from "../../domain/markdown";
import { DocumentationActions } from "../components/documentation-actions";

const text = messages.documentation;

export function DocumentationDetailView({
  document,
}: {
  document: DocumentationDto;
}) {
  const { id, title, project, component, repository, sourceUrl } = document;
  const details: [string, React.ReactNode][] = [
    [
      messages.catalog.project,
      <RecordLink
        key="p"
        href={`/catalog/${project.slug}`}
        className="font-normal"
      >
        {project.name}
      </RecordLink>,
    ],
    [messages.catalog.component, component?.name ?? text.wholeProject],
    [
      text.fields.source,
      repository
        ? `${repository.fullName}, ${document.path}`
        : text.writtenHere,
    ],
    document.importedAt
      ? [
          text.fields.importedAt,
          <DateText key="i" value={document.importedAt} withTime />,
        ]
      : [
          text.fields.updatedAt,
          <DateText key="u" value={document.updatedAt} withTime />,
        ],
  ];

  return (
    <>
      <PageHeader
        title={title}
        description={[project.name, component?.name]
          .filter(Boolean)
          .join(" / ")}
        actions={
          <DocumentationActions
            id={id}
            title={title}
            isImported={Boolean(repository)}
          />
        }
      />
      <article className="border-t pt-6 pb-10">
        <MarkdownText
          content={withoutTitle(document.content, title)}
          url={sourceUrl}
          imageBaseUrl={document.imageBaseUrl}
        />
      </article>
      <Section
        id="documentation-details"
        title={messages.catalog.details}
        action={
          sourceUrl && (
            <ExternalLink href={sourceUrl}>{text.openSource}</ExternalLink>
          )
        }
      >
        <DetailList items={details} />
      </Section>
    </>
  );
}

import { ExternalLink } from "@/shared/components/common/external-link";
import { PageHeader } from "@/shared/components/common/page-header";
import { messages } from "@/shared/i18n";
import type { RepositoryDto } from "../../application/dtos/repository-dtos";
import { RepositoryTabs } from "../components/repository-tabs";

export function RepositoryDetailView({
  repository,
}: {
  repository: RepositoryDto;
}) {
  const { noDescription, openOnProvider } = messages.repositories;
  return (
    <>
      <PageHeader
        title={repository.fullName}
        description={repository.description ?? noDescription}
        actions={
          <ExternalLink href={repository.url}>{openOnProvider}</ExternalLink>
        }
      />
      <RepositoryTabs repository={repository} />
    </>
  );
}

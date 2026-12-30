"use client";

import Link from "next/link";
import { useState } from "react";
import { CatalogLinkFields } from "@/modules/catalog/presentation/components/catalog-link-fields";
import { ProviderError } from "@/modules/integrations/presentation/components/provider-error";
import type { RepositoryDto } from "@/modules/repositories/application/dtos/repository-dtos";
import { useRepositories } from "@/modules/repositories/presentation/hooks/use-repository-queries";
import { getErrorMessage } from "@/shared/api/api-client";
import { EmptyState } from "@/shared/components/common/empty-state";
import { InlineError } from "@/shared/components/common/error-state";
import { Field } from "@/shared/components/common/field";
import { ImportIssues } from "@/shared/components/common/import-issues";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { Section } from "@/shared/components/common/section";
import { SelectionList } from "@/shared/components/common/selection-list";
import { Button } from "@/shared/components/ui/button";
import { Input, Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import type { FileResultDto } from "../../application/documentation-dtos";
import { IMPORT_LIMIT } from "../../application/documentation-schemas";
import { useFileImport } from "../view-models/use-file-import";

const text = messages.documentation.import;

/** Largest page the API returns. */
const MAX_OPTIONS = 100;

function describeResult({ status, errorCode = "" }: FileResultDto) {
  if (status === "already_imported") return text.alreadyImported;
  return messages.errors.codes[errorCode] ?? messages.errors.generic;
}

function FileImport({ repository }: { repository: RepositoryDto }) {
  const view = useFileImport(repository);
  const { query, selection } = view;
  const { selected } = selection;

  if (query.error) {
    return (
      <ProviderError error={query.error} onRetry={() => void query.refetch()} />
    );
  }
  if (!query.data) return <ListSkeleton rows={4} />;
  if (query.data.items.length === 0) {
    return <p className="text-muted-foreground">{text.noFiles}</p>;
  }

  return (
    <>
      {view.issues.length > 0 && (
        <ImportIssues
          title={text.issuesTitle}
          issues={view.issues.map((issue) => ({
            name: issue.path,
            message: describeResult(issue),
          }))}
          link={{ href: "/documentation", label: text.goToList }}
        />
      )}
      <Section id="files" title={text.files}>
        <div className="space-y-6">
          {query.data.isTruncated && (
            <p className="text-muted-foreground">{text.truncated}</p>
          )}
          <Field label={text.filter} className="max-w-sm">
            {(control) => (
              <Input
                {...control}
                type="search"
                value={view.filter}
                onChange={(event) => view.changeFilter(event.target.value)}
              />
            )}
          </Field>
          {selection.list.total === 0 ? (
            <p className="text-muted-foreground">{text.noMatches}</p>
          ) : (
            <SelectionList
              selection={selection}
              disabledLabel={messages.repositories.import.imported}
            />
          )}
        </div>
      </Section>
      <Section id="destination" title={text.destination}>
        <div className="space-y-6">
          <CatalogLinkFields
            value={view.link}
            onChange={view.changeLink}
            current={repository}
            errorCodes={{ projectId: view.projectError }}
            required="project"
          />
          {(view.errorMessage || view.isOverLimit) && (
            <p role="alert" className="text-destructive">
              {view.isOverLimit
                ? messages.repositories.import.limit(IMPORT_LIMIT)
                : view.errorMessage}
            </p>
          )}
          <Button
            disabled={
              selected.size === 0 || view.isOverLimit || view.isImporting
            }
            onClick={view.submit}
          >
            {view.isImporting
              ? messages.repositories.import.importing
              : text.submit(selected.size)}
          </Button>
        </div>
      </Section>
    </>
  );
}

export function DocumentationImportView() {
  const { data, error, refetch } = useRepositories({
    page: 1,
    pageSize: MAX_OPTIONS,
  });
  const [repositoryId, setRepositoryId] = useState("");
  const repository = data?.items.find(({ id }) => id === repositoryId);

  if (error) {
    return (
      <InlineError
        message={getErrorMessage(error)}
        onRetry={() => void refetch()}
      />
    );
  }
  if (!data) return <ListSkeleton />;
  if (data.total === 0) {
    return (
      <EmptyState
        title={text.noRepositoriesTitle}
        description={text.noRepositoriesDescription}
        action={
          <Button asChild>
            <Link href="/repositories/import">
              {messages.repositories.import.title}
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-10">
      <Field label={text.repository} className="max-w-sm">
        {(control) => (
          <Select
            {...control}
            options={{
              "": text.chooseRepository,
              ...Object.fromEntries(
                data.items.map(({ id, fullName }) => [id, fullName]),
              ),
            }}
            value={repositoryId}
            onChange={(event) => setRepositoryId(event.target.value)}
          />
        )}
      </Field>
      {repository && <FileImport key={repository.id} repository={repository} />}
    </div>
  );
}

"use client";

import { CatalogLinkFields } from "@/modules/catalog/presentation/components/catalog-link-fields";
import { ProviderError } from "@/modules/integrations/presentation/components/provider-error";
import { EmptyState } from "@/shared/components/common/empty-state";
import { ImportIssues } from "@/shared/components/common/import-issues";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { Section } from "@/shared/components/common/section";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import type { ImportResultDto } from "../../application/dtos/repository-dtos";
import { IMPORT_LIMIT } from "../../application/schemas/repository-schemas";
import { AvailableRepositories } from "../components/available-repositories";
import { useImport, type DestinationType } from "../view-models/use-import";

const text = messages.repositories.import;
const destinations = Object.entries(text.destinations) as [
  DestinationType,
  string,
][];

function describeResult({ status, errorCode = "" }: ImportResultDto) {
  return (
    text.resultMessages[errorCode || status] ??
    messages.errors.codes[errorCode] ??
    messages.errors.generic
  );
}

export function ImportView() {
  const view = useImport();
  const { data, error, refetch } = view.query;

  if (error) {
    return <ProviderError error={error} onRetry={() => void refetch()} />;
  }
  if (!data) return <ListSkeleton rows={6} />;
  if (data.items.length === 0) {
    return (
      <EmptyState title={text.emptyTitle} description={text.emptyDescription} />
    );
  }

  return (
    <>
      {view.issues.length > 0 && (
        <ImportIssues
          title={text.issuesTitle}
          issues={view.issues.map((issue) => ({
            name: issue.fullName,
            message: describeResult(issue),
          }))}
          link={{ href: "/repositories", label: text.goToList }}
        />
      )}
      <Section id="available" title={text.select}>
        <AvailableRepositories view={view} />
      </Section>
      <Section id="destination" title={text.destination}>
        <div className="space-y-4">
          <fieldset>
            <legend className="sr-only">{text.destination}</legend>
            {destinations.map(([type, label]) => (
              <label
                key={type}
                className="flex min-h-10 w-fit cursor-pointer items-center gap-3 pr-4"
              >
                <input
                  type="radio"
                  name="destination"
                  className="size-4 shrink-0 accent-primary"
                  checked={view.destination === type}
                  onChange={() => view.setDestination(type)}
                />
                {label}
              </label>
            ))}
          </fieldset>
          {view.destination === "project" && (
            <CatalogLinkFields
              value={{ projectId: view.projectId, componentId: "" }}
              onChange={({ projectId }) => view.changeProject(projectId)}
              errorCodes={{ projectId: view.projectError }}
              required="project"
              hideComponent
            />
          )}
          {(view.errorMessage || view.isOverLimit) && (
            <p role="alert" className="text-destructive">
              {view.isOverLimit ? text.limit(IMPORT_LIMIT) : view.errorMessage}
            </p>
          )}
          <Button
            disabled={
              view.selection.selected.size === 0 ||
              view.isOverLimit ||
              view.isImporting
            }
            onClick={view.submit}
          >
            {view.isImporting
              ? text.importing
              : text.submit(view.selection.selected.size)}
          </Button>
        </div>
      </Section>
    </>
  );
}

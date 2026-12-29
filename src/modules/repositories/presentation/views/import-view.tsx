"use client";

import Link from "next/link";
import { ProviderError } from "@/modules/integrations/presentation/components/provider-error";
import { EmptyState } from "@/shared/components/common/empty-state";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { Section } from "@/shared/components/common/section";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import type { ImportResultDto } from "../../application/dtos/repository-dtos";
import { IMPORT_LIMIT } from "../../application/schemas/repository-schemas";
import { AvailableRepositories } from "../components/available-repositories";
import { ProjectSelect } from "../components/project-select";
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

function ImportIssues({ issues }: { issues: ImportResultDto[] }) {
  return (
    <div role="alert" className="mb-10 border-t pt-4">
      <h2 className="text-base font-medium">{text.issuesTitle}</h2>
      <ul className="mt-2 mb-4 space-y-2">
        {issues.map((issue) => (
          <li key={issue.fullName}>
            <span className="font-medium wrap-anywhere">{issue.fullName}</span>
            <span className="block text-muted-foreground">
              {describeResult(issue)}
            </span>
          </li>
        ))}
      </ul>
      <Button asChild variant="outline">
        <Link href="/repositories">{text.goToList}</Link>
      </Button>
    </div>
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
      {view.issues.length > 0 && <ImportIssues issues={view.issues} />}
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
            <ProjectSelect
              value={view.projectId}
              onChange={view.changeProject}
              emptyLabel={text.chooseProject}
              errorCode={view.projectError}
              required
            />
          )}
          {(view.errorMessage || view.isOverLimit) && (
            <p role="alert" className="text-destructive">
              {view.isOverLimit ? text.limit(IMPORT_LIMIT) : view.errorMessage}
            </p>
          )}
          <Button
            disabled={
              view.selected.size === 0 || view.isOverLimit || view.isImporting
            }
            onClick={view.submit}
          >
            {view.isImporting
              ? text.importing
              : text.submit(view.selected.size)}
          </Button>
        </div>
      </Section>
    </>
  );
}

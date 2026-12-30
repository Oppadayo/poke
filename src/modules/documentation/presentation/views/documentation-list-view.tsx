"use client";

import Link from "next/link";
import { Field } from "@/shared/components/common/field";
import { FilteredList } from "@/shared/components/common/filtered-list";
import { Section } from "@/shared/components/common/section";
import { Button } from "@/shared/components/ui/button";
import { Select } from "@/shared/components/ui/form-controls";
import { RecordLink } from "@/shared/components/common/record-link";
import { messages } from "@/shared/i18n";
import type { DocumentationSummaryDto } from "../../application/documentation-dtos";
import { useDocumentationFilters } from "../view-models/use-documentation-filters";

const text = messages.documentation;

function groupBy<T>(items: T[], getKey: (item: T) => string) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = getKey(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups];
}

/** Documents by project and, inside it, by component. */
function DocumentationGroups({ items }: { items: DocumentationSummaryDto[] }) {
  return (
    <div>
      {groupBy(items, ({ project }) => project.id).map(([id, documents]) => (
        <Section
          key={id}
          id={`project-${id}`}
          title={documents[0].project.name}
        >
          <div className="space-y-8">
            {groupBy(documents, ({ component }) => component?.id ?? "").map(
              ([componentId, group]) => (
                <div key={componentId}>
                  <h3 className="mb-2 text-xs text-muted-foreground">
                    {group[0].component?.name ?? text.wholeProject}
                  </h3>
                  <ul>
                    {group.map((document) => (
                      <li
                        key={document.id}
                        className="border-t py-3 wrap-anywhere"
                      >
                        <RecordLink href={`/documentation/${document.id}`}>
                          {document.title}
                        </RecordLink>
                        <p className="mt-1 text-muted-foreground">
                          {document.repository
                            ? `${document.repository.fullName}, ${document.path}`
                            : text.writtenHere}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            )}
          </div>
        </Section>
      ))}
    </div>
  );
}

export function DocumentationListView() {
  const list = useDocumentationFilters();
  return (
    <FilteredList
      list={list}
      text={text}
      emptyAction={
        <Button asChild>
          <Link href="/documentation/import">{text.import.title}</Link>
        </Button>
      }
      filters={
        <Field label={text.project} className="w-full sm:w-56">
          {(control) => (
            <Select
              {...control}
              options={{
                "": text.allProjects,
                ...Object.fromEntries(
                  list.projects.map(({ id, name }) => [id, name]),
                ),
              }}
              value={list.projectId}
              onChange={(event) => list.changeProject(event.target.value)}
            />
          )}
        </Field>
      }
    >
      {(items) => <DocumentationGroups items={items} />}
    </FilteredList>
  );
}

"use client";

import Link from "next/link";
import { Field } from "@/shared/components/common/field";
import { FilteredList } from "@/shared/components/common/filtered-list";
import { Button } from "@/shared/components/ui/button";
import { Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import { ProjectTable } from "../components/project-table";
import { useProjectList } from "../view-models/use-project-list";

const text = messages.catalog;

export function ProjectListView() {
  const list = useProjectList();
  return (
    <FilteredList
      list={list}
      text={text}
      emptyAction={
        <Button asChild>
          <Link href="/catalog/new">{text.createProject}</Link>
        </Button>
      }
      filters={
        <Field label={text.fields.status} className="w-40">
          {(control) => (
            <Select
              {...control}
              options={{ "": text.allStatuses, ...text.statuses }}
              value={list.status}
              onChange={(event) => list.changeStatus(event.target.value)}
            />
          )}
        </Field>
      }
    >
      {(projects) => <ProjectTable projects={projects} />}
    </FilteredList>
  );
}

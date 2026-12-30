"use client";

import Link from "next/link";
import { Field } from "@/shared/components/common/field";
import { FilteredList } from "@/shared/components/common/filtered-list";
import { Button } from "@/shared/components/ui/button";
import { Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import { EnvironmentTable } from "../components/environment-table";
import { useEnvironmentList } from "../view-models/use-environment-list";

const text = messages.environments;

export function EnvironmentListView() {
  const list = useEnvironmentList();
  return (
    <FilteredList
      list={list}
      text={text}
      emptyAction={
        <Button asChild>
          <Link href="/environments/new">{text.save}</Link>
        </Button>
      }
      filters={
        <>
          <Field label={text.fields.kind} className="w-44">
            {(control) => (
              <Select
                {...control}
                options={{ "": text.all, ...text.kinds }}
                value={list.kind}
                onChange={(event) =>
                  list.changeFilter("kind", event.target.value)
                }
              />
            )}
          </Field>
          <Field label={text.fields.status} className="w-44">
            {(control) => (
              <Select
                {...control}
                options={{ "": text.allStatuses, ...text.statuses }}
                value={list.status}
                onChange={(event) =>
                  list.changeFilter("status", event.target.value)
                }
              />
            )}
          </Field>
        </>
      }
    >
      {(environments) => <EnvironmentTable environments={environments} />}
    </FilteredList>
  );
}

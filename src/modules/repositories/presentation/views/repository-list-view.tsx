"use client";

import Link from "next/link";
import { Field } from "@/shared/components/common/field";
import { FilteredList } from "@/shared/components/common/filtered-list";
import { Button } from "@/shared/components/ui/button";
import { Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import { RepositoryTable } from "../components/repository-table";
import { useRepositoryList } from "../view-models/use-repository-list";

const text = messages.repositories;

export function RepositoryListView() {
  const list = useRepositoryList();
  // Keeps the current choice listed even when no repository has it anymore.
  const languages = new Set(list.data?.languages);
  if (list.language) languages.add(list.language);

  return (
    <FilteredList
      list={list}
      text={text}
      emptyAction={
        <Button asChild>
          <Link href="/repositories/import">{text.import.title}</Link>
        </Button>
      }
      filters={
        <>
          <Field label={text.fields.visibility} className="w-36">
            {(control) => (
              <Select
                {...control}
                options={{ "": text.all, ...text.visibilities }}
                value={list.visibility}
                onChange={(event) =>
                  list.changeFilter("visibility", event.target.value)
                }
              />
            )}
          </Field>
          <Field label={text.fields.language} className="w-36">
            {(control) => (
              <Select
                {...control}
                options={{
                  "": text.all,
                  ...Object.fromEntries([...languages].map((l) => [l, l])),
                }}
                value={list.language}
                onChange={(event) =>
                  list.changeFilter("language", event.target.value)
                }
              />
            )}
          </Field>
        </>
      }
    >
      {(repositories) => <RepositoryTable repositories={repositories} />}
    </FilteredList>
  );
}

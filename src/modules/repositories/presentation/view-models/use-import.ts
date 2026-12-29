import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/shared/api/api-client";
import { messages } from "@/shared/i18n";
import { clampPage } from "@/shared/types/page";
import type { ImportResultDto } from "../../application/dtos/repository-dtos";
import {
  IMPORT_LIMIT,
  type ImportRepositoriesInput,
} from "../../application/schemas/repository-schemas";
import {
  useAvailableRepositories,
  useImportRepositories,
} from "../hooks/use-repository-queries";

export type DestinationType = ImportRepositoriesInput["destination"]["type"];

const PAGE_SIZE = 20;

/** The provider returns the complete list, so filtering happens here. */
export function useImport() {
  const router = useRouter();
  const query = useAvailableRepositories();
  const mutation = useImportRepositories();
  const [filter, setFilter] = useState({ q: "", visibility: "", page: 1 });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [destination, setDestination] = useState<DestinationType>("none");
  const [projectId, setProjectId] = useState("");
  const [projectError, setProjectError] = useState<string>();
  const [issues, setIssues] = useState<ImportResultDto[]>([]);

  const q = filter.q.trim().toLowerCase();
  const matches = (query.data?.items ?? []).filter(
    (item) =>
      (!filter.visibility || item.visibility === filter.visibility) &&
      `${item.fullName} ${item.description ?? ""}`.toLowerCase().includes(q),
  );
  const range = { page: filter.page, pageSize: PAGE_SIZE };
  const page = clampPage(range, matches.length);
  const items = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectable = items.filter((item) => !item.isImported);

  function toggle(fullNames: string[], isSelected: boolean) {
    const next = new Set(selected);
    for (const name of fullNames) {
      if (isSelected) next.add(name);
      else next.delete(name);
    }
    setSelected(next);
  }

  function submit() {
    if (destination === "project" && !projectId) {
      setProjectError("required");
      return;
    }
    setIssues([]);
    mutation.mutate(
      {
        fullNames: [...selected],
        destination:
          destination === "project"
            ? { type: destination, projectId }
            : { type: destination },
      },
      {
        onSuccess({ results }) {
          const imported = results.filter(
            ({ status }) => status === "imported",
          );
          const pending = results.filter(
            ({ status, errorCode }) => status !== "imported" || errorCode,
          );
          if (imported.length > 0) {
            toast.success(messages.repositories.import.done(imported.length));
          }
          setSelected(new Set());
          setIssues(pending);
          if (pending.length === 0) router.push("/repositories");
          router.refresh();
        },
      },
    );
  }

  return {
    query,
    filter,
    changeFilter: (changes: Partial<typeof filter>) =>
      setFilter({ ...filter, page: 1, ...changes }),
    list: { items, page, pageSize: PAGE_SIZE, total: matches.length },
    selected,
    toggle,
    isPageSelected:
      selectable.length > 0 &&
      selectable.every((item) => selected.has(item.fullName)),
    togglePage: (isSelected: boolean) =>
      toggle(
        selectable.map((item) => item.fullName),
        isSelected,
      ),
    hasSelectable: selectable.length > 0,
    isOverLimit: selected.size > IMPORT_LIMIT,
    destination,
    setDestination,
    projectId,
    projectError,
    changeProject(id: string) {
      setProjectId(id);
      setProjectError(undefined);
    },
    submit,
    isImporting: mutation.isPending,
    errorMessage: mutation.isError
      ? getErrorMessage(mutation.error)
      : undefined,
    issues,
  };
}

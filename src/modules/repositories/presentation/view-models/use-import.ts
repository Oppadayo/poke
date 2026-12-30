import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/shared/api/api-client";
import { messages } from "@/shared/i18n";
import { useSelection } from "@/shared/hooks/use-selection";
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

/** The provider returns the complete list, so filtering happens here. */
export function useImport() {
  const router = useRouter();
  const query = useAvailableRepositories();
  const mutation = useImportRepositories();
  const [filter, setFilter] = useState({ q: "", visibility: "" });
  const [destination, setDestination] = useState<DestinationType>("none");
  const [projectId, setProjectId] = useState("");
  const [projectError, setProjectError] = useState<string>();
  const [issues, setIssues] = useState<ImportResultDto[]>([]);

  const q = filter.q.trim().toLowerCase();
  const items = (query.data?.items ?? [])
    .filter(
      (item) =>
        (!filter.visibility || item.visibility === filter.visibility) &&
        `${item.fullName} ${item.description ?? ""}`.toLowerCase().includes(q),
    )
    .map((item) => ({
      id: item.fullName,
      label: item.fullName,
      detail: [
        messages.repositories.visibilities[item.visibility],
        item.language,
        item.description,
      ]
        .filter(Boolean)
        .join(" · "),
      isDisabled: item.isImported,
    }));
  const selection = useSelection(items);

  function submit() {
    if (destination === "project" && !projectId) {
      setProjectError("required");
      return;
    }
    setIssues([]);
    mutation.mutate(
      {
        fullNames: [...selection.selected],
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
          selection.clear();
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
    changeFilter(changes: Partial<typeof filter>) {
      setFilter({ ...filter, ...changes });
      selection.setPage(1);
    },
    selection,
    isOverLimit: selection.selected.size > IMPORT_LIMIT,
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

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { RepositoryDto } from "@/modules/repositories/application/dtos/repository-dtos";
import { getErrorMessage } from "@/shared/api/api-client";
import { useSelection } from "@/shared/hooks/use-selection";
import { messages } from "@/shared/i18n";
import type { FileResultDto } from "../../application/documentation-dtos";
import { IMPORT_LIMIT } from "../../application/documentation-schemas";
import {
  useImportDocumentation,
  useRepositoryFiles,
} from "../hooks/use-documentation-queries";

export function useFileImport(repository: RepositoryDto) {
  const router = useRouter();
  const query = useRepositoryFiles(repository.id);
  const mutation = useImportDocumentation();
  const [filter, setFilter] = useState("");
  const [link, setLink] = useState({
    projectId: repository.project?.id ?? "",
    componentId: repository.component?.id ?? "",
  });
  const [projectError, setProjectError] = useState<string>();
  const [issues, setIssues] = useState<FileResultDto[]>([]);

  const selection = useSelection(
    (query.data?.items ?? [])
      .filter(({ path }) =>
        path.toLowerCase().includes(filter.trim().toLowerCase()),
      )
      .map(({ path, isImported }) => ({
        id: path,
        label: path,
        isDisabled: isImported,
      })),
  );

  function submit() {
    if (!link.projectId) {
      setProjectError("required");
      return;
    }
    setIssues([]);
    mutation.mutate(
      {
        repositoryId: repository.id,
        paths: [...selection.selected],
        projectId: link.projectId,
        componentId: link.componentId || null,
      },
      {
        onSuccess({ results }) {
          const pending = results.filter(({ status }) => status !== "imported");
          const total = results.length - pending.length;
          if (total > 0) {
            toast.success(messages.documentation.import.done(total));
          }
          selection.clear();
          setIssues(pending);
          if (pending.length === 0) router.push("/documentation");
        },
      },
    );
  }

  return {
    query,
    filter,
    changeFilter(value: string) {
      setFilter(value);
      selection.setPage(1);
    },
    selection,
    isOverLimit: selection.selected.size > IMPORT_LIMIT,
    link,
    projectError,
    changeLink(value: typeof link) {
      setLink(value);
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

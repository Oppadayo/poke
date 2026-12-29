import { useState } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/shared/api/api-client";
import { messages } from "@/shared/i18n";
import type { ComponentDto } from "../../application/dtos/catalog-dtos";
import {
  useComponents,
  useDeleteComponent,
} from "../hooks/use-catalog-queries";

type ActiveDialog =
  { kind: "create" } | { kind: "edit" | "delete"; component: ComponentDto };

export function useComponentManager(projectId: string) {
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<ActiveDialog>();
  const query = useComponents(projectId, page);
  const remove = useDeleteComponent();

  return {
    data: query.data,
    errorMessage: query.isError ? getErrorMessage(query.error) : undefined,
    retry: () => void query.refetch(),
    setPage,
    dialog,
    closeDialog: () => setDialog(undefined),
    openCreate: () => setDialog({ kind: "create" }),
    openEdit: (component: ComponentDto) =>
      setDialog({ kind: "edit", component }),
    openDelete(component: ComponentDto) {
      remove.reset();
      setDialog({ kind: "delete", component });
    },
    isDeleting: remove.isPending,
    hasDeleted: remove.isSuccess,
    deleteError: remove.isError ? getErrorMessage(remove.error) : undefined,
    confirmDelete({ id, name }: ComponentDto) {
      remove.mutate(id, {
        onSuccess: () => {
          setDialog(undefined);
          toast.success(messages.catalog.toasts.deleted(name));
        },
      });
    },
  };
}

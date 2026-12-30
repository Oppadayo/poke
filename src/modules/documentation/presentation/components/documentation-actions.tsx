"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getErrorMessage } from "@/shared/api/api-client";
import { ConfirmButton } from "@/shared/components/common/confirm-button";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import {
  useRefreshAllDocumentation,
  useRefreshDocumentation,
  useRemoveDocumentation,
} from "../hooks/use-documentation-queries";

const text = messages.documentation;

export function RefreshAllButton() {
  const refresh = useRefreshAllDocumentation();
  return (
    <Button
      variant="outline"
      aria-disabled={refresh.isPending}
      onClick={() => {
        if (refresh.isPending) return;
        refresh.mutate(undefined, {
          onSuccess({ updated, failed }) {
            if (failed.length > 0) {
              toast.error(text.refreshFailed(failed.join(", ")));
            }
            if (updated > 0 || failed.length === 0) {
              toast.success(text.refreshedAll(updated));
            }
          },
          onError: (error) => toast.error(getErrorMessage(error)),
        });
      }}
    >
      {refresh.isPending ? text.refreshing : text.refreshAll}
    </Button>
  );
}

interface DocumentationActionsProps {
  id: string;
  title: string;
  isImported: boolean;
}

export function DocumentationActions({
  id,
  title,
  isImported,
}: DocumentationActionsProps) {
  const router = useRouter();
  const refresh = useRefreshDocumentation(id);
  const remove = useRemoveDocumentation(id);

  return (
    <div className="flex flex-wrap gap-2">
      {isImported && (
        <Button
          variant="outline"
          aria-disabled={refresh.isPending}
          onClick={() => {
            if (refresh.isPending) return;
            refresh.mutate(undefined, {
              onSuccess(document) {
                toast.success(text.refreshed(document.title));
                router.refresh();
              },
              onError: (error) => toast.error(getErrorMessage(error)),
            });
          }}
        >
          {refresh.isPending ? text.refreshing : text.refresh}
        </Button>
      )}
      <Button asChild variant="outline">
        <Link href={`/documentation/${id}/edit`}>
          {isImported ? text.editLink : messages.actions.edit}
        </Link>
      </Button>
      <ConfirmButton
        label={messages.actions.delete}
        title={text.deleteTitle(title)}
        description={isImported ? text.deleteImported : text.deleteWritten}
        confirmLabel={text.deleteConfirm}
        mutation={remove}
        onDone={() => {
          toast.success(text.deleted(title));
          router.replace("/documentation");
        }}
      />
    </div>
  );
}

"use client";

import { toast } from "sonner";
import { getErrorMessage } from "@/shared/api/api-client";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import {
  useCheckAllEnvironments,
  useCheckEnvironment,
} from "../hooks/use-environment-queries";

const text = messages.environments;

export function CheckAllButton() {
  const check = useCheckAllEnvironments();
  return (
    <Button
      variant="outline"
      aria-disabled={check.isPending}
      onClick={() => {
        if (check.isPending) return;
        check.mutate(undefined, {
          onSuccess: () => toast.success(text.checkedAll),
          onError: (error) => toast.error(getErrorMessage(error)),
        });
      }}
    >
      {check.isPending ? text.checking : text.checkAll}
    </Button>
  );
}

export function CheckButton({ id }: { id: string }) {
  const check = useCheckEnvironment(id);
  return (
    <Button
      aria-disabled={check.isPending}
      onClick={() => {
        if (check.isPending) return;
        check.mutate(undefined, {
          onError: (error) => toast.error(getErrorMessage(error)),
        });
      }}
    >
      {check.isPending ? text.checking : text.check}
    </Button>
  );
}

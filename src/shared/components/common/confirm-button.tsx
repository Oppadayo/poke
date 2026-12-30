"use client";

import { useState } from "react";
import { getErrorMessage } from "@/shared/api/api-client";
import { Button } from "@/shared/components/ui/button";
import { ConfirmDialog } from "./dialogs";

interface ConfirmButtonProps {
  label: string;
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel?: string;
  mutation: {
    mutate: (input: void, options: { onSuccess: () => void }) => void;
    reset: () => void;
    isPending: boolean;
    error: unknown;
  };
  onDone: () => void;
}

/** Destructive action that asks first and shows its own failure. */
export function ConfirmButton({
  label,
  title,
  description,
  confirmLabel,
  pendingLabel,
  mutation,
  onDone,
}: ConfirmButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button
        variant="destructive"
        onClick={() => {
          mutation.reset();
          setIsOpen(true);
        }}
      >
        {label}
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={title}
        description={description}
        error={mutation.error ? getErrorMessage(mutation.error) : undefined}
        confirm={{
          label: confirmLabel,
          pendingLabel,
          isPending: mutation.isPending,
          onConfirm: () =>
            mutation.mutate(undefined, {
              onSuccess: () => {
                setIsOpen(false);
                onDone();
              },
            }),
        }}
      />
    </>
  );
}

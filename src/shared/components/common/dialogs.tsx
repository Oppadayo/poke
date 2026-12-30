"use client";

import { X } from "lucide-react";
import { AlertDialog, Dialog } from "radix-ui";
import { useRef } from "react";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/utils/cn";

const overlayStyles = "fixed inset-0 z-40 bg-black/60";
const contentStyles =
  "fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-md border bg-popover p-6 text-popover-foreground";

/** Without a trigger component, the library loses the focus on closing. */
function useFocusReturn(onClose?: (event: Event) => void) {
  const opener = useRef<Element>(null);
  return {
    onOpenAutoFocus() {
      opener.current = document.activeElement;
    },
    onCloseAutoFocus(event: Event) {
      onClose?.(event);
      if (event.defaultPrevented) return;
      event.preventDefault();
      if (opener.current instanceof HTMLElement) opener.current.focus();
    },
  };
}

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
}

export function FormDialog({
  open,
  onOpenChange,
  title,
  className,
  children,
}: DialogProps & { className?: string; children: React.ReactNode }) {
  const focusReturn = useFocusReturn();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={overlayStyles} />
        <Dialog.Content
          {...focusReturn}
          onOpenAutoFocus={(event) => {
            focusReturn.onOpenAutoFocus();
            // The close button comes first, but people open this to type.
            const field = (
              event.currentTarget as Element | null
            )?.querySelector<HTMLElement>("input, select, textarea");
            if (!field) return;
            event.preventDefault();
            field.focus();
          }}
          aria-describedby={undefined}
          className={cn(contentStyles, className)}
        >
          <div className="mb-6 flex items-center justify-between gap-4">
            <Dialog.Title className="text-base font-semibold">
              {title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={messages.actions.close}
              >
                <X aria-hidden />
              </Button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface ConfirmDialogProps extends DialogProps {
  description: string;
  /** Omit when the action is blocked; only the close button is shown. */
  confirm?: {
    label: string;
    pendingLabel?: string;
    onConfirm: () => void;
    isPending: boolean;
  };
  error?: string;
  onCloseAutoFocus?: (event: Event) => void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirm,
  error,
  onCloseAutoFocus,
}: ConfirmDialogProps) {
  const focusReturn = useFocusReturn(onCloseAutoFocus);
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={overlayStyles} />
        <AlertDialog.Content {...focusReturn} className={contentStyles}>
          <AlertDialog.Title className="text-base font-semibold break-words">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-muted-foreground">
            {description}
          </AlertDialog.Description>
          {error && (
            <p role="alert" className="mt-4 text-destructive">
              {error}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="outline">
                {confirm ? messages.actions.cancel : messages.actions.close}
              </Button>
            </AlertDialog.Cancel>
            {confirm && (
              <Button
                variant="destructive"
                disabled={confirm.isPending}
                onClick={confirm.onConfirm}
              >
                {confirm.isPending
                  ? (confirm.pendingLabel ?? messages.actions.deleting)
                  : confirm.label}
              </Button>
            )}
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

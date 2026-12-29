"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useRef } from "react";
import { ConfirmDialog, FormDialog } from "@/shared/components/common/dialogs";
import { EmptyState } from "@/shared/components/common/empty-state";
import { InlineError } from "@/shared/components/common/error-state";
import { Pagination } from "@/shared/components/common/pagination";
import { Section } from "@/shared/components/common/section";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import type { ComponentDto } from "../../application/dtos/catalog-dtos";
import { useComponentManager } from "../view-models/use-component-manager";
import { ComponentForm } from "./component-form";
import { LifecycleIndicator } from "./indicators";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";

const text = messages.catalog;

interface ComponentRowProps {
  component: ComponentDto;
  onEdit: () => void;
  onDelete: () => void;
}

function ComponentRow({ component, onEdit, onDelete }: ComponentRowProps) {
  const { name, slug, description, type, lifecycle } = component;
  return (
    <li className="flex items-start justify-between gap-4 border-t py-3 first:border-t-0 first:pt-0">
      <div className="min-w-0">
        <h3 className="font-medium break-words">{name}</h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
          <span>{text.types[type]}</span>
          <LifecycleIndicator lifecycle={lifecycle} />
          <span className="font-mono text-xs break-all">{slug}</span>
        </p>
        {description && (
          <p className="mt-2 max-w-[65ch] break-words">{description}</p>
        )}
      </div>
      <div className="flex shrink-0 gap-1">
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={messages.actions.editItem(name)}
          onClick={onEdit}
        >
          <Pencil aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label={messages.actions.deleteItem(name)}
          onClick={onDelete}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
    </li>
  );
}

export function ComponentManager({ projectId }: { projectId: string }) {
  const manager = useComponentManager(projectId);
  const addButton = useRef<HTMLButtonElement>(null);
  const { data, dialog, errorMessage } = manager;
  const editing = dialog?.kind === "edit" ? dialog.component : undefined;
  const deleting = dialog?.kind === "delete" ? dialog.component : undefined;

  return (
    <Section
      id="project-components"
      title={text.components}
      action={
        <Button ref={addButton} variant="outline" onClick={manager.openCreate}>
          {text.addComponent}
        </Button>
      }
    >
      {errorMessage ? (
        <InlineError message={errorMessage} onRetry={manager.retry} />
      ) : !data ? (
        <ListSkeleton />
      ) : data.total === 0 ? (
        <EmptyState
          title={text.noComponentsTitle}
          description={text.noComponentsDescription}
        />
      ) : (
        <>
          <ul>
            {data.items.map((component) => (
              <ComponentRow
                key={component.id}
                component={component}
                onEdit={() => manager.openEdit(component)}
                onDelete={() => manager.openDelete(component)}
              />
            ))}
          </ul>
          <Pagination data={data} onPageChange={manager.setPage} />
        </>
      )}

      <FormDialog
        open={dialog?.kind === "create" || Boolean(editing)}
        onOpenChange={manager.closeDialog}
        title={editing ? text.editComponent : text.addComponent}
      >
        <ComponentForm
          projectId={projectId}
          component={editing}
          onClose={manager.closeDialog}
        />
      </FormDialog>
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={manager.closeDialog}
        title={text.deleteComponent.title(deleting?.name ?? "")}
        description={text.deleteComponent.description}
        error={manager.deleteError}
        confirm={{
          label: text.deleteComponent.confirm,
          onConfirm: () => deleting && manager.confirmDelete(deleting),
          isPending: manager.isDeleting,
        }}
        onCloseAutoFocus={(event) => {
          // After a deletion, the button that opened the dialog is gone.
          if (!manager.hasDeleted) return;
          event.preventDefault();
          addButton.current?.focus();
        }}
      />
    </Section>
  );
}

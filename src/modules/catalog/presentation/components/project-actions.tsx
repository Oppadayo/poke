"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/shared/api/api-client";
import { ConfirmDialog } from "@/shared/components/common/dialogs";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import type { ProjectDto } from "../../application/dtos/catalog-dtos";
import { useComponents, useDeleteProject } from "../hooks/use-catalog-queries";

export function ProjectActions({ project }: { project: ProjectDto }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const remove = useDeleteProject(project.id);
  // The list on this page may have changed since the server rendered the count.
  const components = useComponents(project.id, 1);
  const isBlocked = (components.data?.total ?? project.componentCount) > 0;
  const text = messages.catalog.deleteProject;

  function changeOpen(open: boolean) {
    setIsOpen(open);
    if (open) remove.reset();
  }

  function confirmDelete() {
    remove.mutate(undefined, {
      onSuccess: () => {
        setIsOpen(false);
        toast.success(messages.catalog.toasts.deleted(project.name));
        router.replace("/catalog");
      },
    });
  }

  return (
    <div className="flex gap-2">
      <Button asChild variant="outline">
        <Link href={`/catalog/${project.slug}/edit`}>
          {messages.actions.edit}
        </Link>
      </Button>
      <Button variant="destructive" onClick={() => changeOpen(true)}>
        {messages.actions.delete}
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={changeOpen}
        title={text.title(project.name)}
        description={isBlocked ? text.blocked : text.description}
        error={remove.isError ? getErrorMessage(remove.error) : undefined}
        confirm={
          isBlocked
            ? undefined
            : {
                label: text.confirm,
                onConfirm: confirmDelete,
                isPending: remove.isPending,
              }
        }
      />
    </div>
  );
}

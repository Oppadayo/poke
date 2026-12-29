import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ApiError, getErrorMessage } from "@/shared/api/api-client";
import { ConfirmDialog } from "@/shared/components/common/dialogs";
import { Field } from "@/shared/components/common/field";
import { Button } from "@/shared/components/ui/button";
import { Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import type { RepositoryDto } from "../../application/dtos/repository-dtos";
import {
  useComponentOptions,
  useLinkRepository,
  useRemoveRepository,
} from "../hooks/use-repository-queries";
import { ProjectSelect } from "./project-select";

const text = messages.repositories;

function LinkForm({ repository }: { repository: RepositoryDto }) {
  const [projectId, setProjectId] = useState(repository.project?.id ?? "");
  const [componentId, setComponentId] = useState(
    repository.component?.id ?? "",
  );
  const components = useComponentOptions(projectId);
  const link = useLinkRepository(repository.id);
  const errors = link.error instanceof ApiError ? link.error.fields : {};
  const { project, component } = repository;

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        link.mutate(
          { projectId: projectId || null, componentId: componentId || null },
          {
            onSuccess: () => toast.success(text.link.saved),
          },
        );
      }}
    >
      <ProjectSelect
        value={projectId}
        onChange={(id) => {
          setProjectId(id);
          setComponentId("");
        }}
        emptyLabel={text.link.noProject}
        current={project}
        errorCode={errors.projectId}
      />
      <Field
        label={text.fields.component}
        errorCode={errors.componentId}
        className="max-w-sm"
      >
        {(control) => (
          <Select
            {...control}
            disabled={!projectId}
            options={Object.fromEntries([
              ["", text.link.noComponent],
              ...(component && projectId === project?.id
                ? [[component.id, component.name]]
                : []),
              ...(components.data?.items.map(({ id, name }) => [id, name]) ??
                []),
            ])}
            value={componentId}
            onChange={(event) => setComponentId(event.target.value)}
          />
        )}
      </Field>
      {link.isError && Object.keys(errors).length === 0 && (
        <p role="alert" className="text-destructive">
          {getErrorMessage(link.error)}
        </p>
      )}
      <Button type="submit" disabled={link.isPending}>
        {link.isPending ? messages.actions.saving : messages.actions.save}
      </Button>
    </form>
  );
}

function RemoveRepository({ repository }: { repository: RepositoryDto }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const remove = useRemoveRepository(repository.id);
  const { removing, action, confirmTitle, description, done } = text.remove;

  return (
    <>
      <p className="mb-4 max-w-[65ch] text-muted-foreground">{description}</p>
      <Button
        variant="destructive"
        onClick={() => {
          remove.reset();
          setIsOpen(true);
        }}
      >
        {action}
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={confirmTitle(repository.fullName)}
        description={description}
        error={remove.isError ? getErrorMessage(remove.error) : undefined}
        confirm={{
          label: action,
          pendingLabel: removing,
          isPending: remove.isPending,
          onConfirm: () =>
            remove.mutate(undefined, {
              onSuccess: () => {
                setIsOpen(false);
                toast.success(done(repository.fullName));
                router.replace("/repositories");
              },
            }),
        }}
      />
    </>
  );
}

export function RepositorySettings({
  repository,
}: {
  repository: RepositoryDto;
}) {
  return (
    <div className="space-y-10">
      <section aria-labelledby="repository-link">
        <h2 id="repository-link" className="mb-4 font-semibold">
          {text.link.title}
        </h2>
        <LinkForm repository={repository} />
      </section>
      <section aria-labelledby="repository-remove">
        <h2 id="repository-remove" className="mb-2 font-semibold">
          {text.remove.title}
        </h2>
        <RemoveRepository repository={repository} />
      </section>
    </div>
  );
}

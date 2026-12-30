import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CatalogLinkFields } from "@/modules/catalog/presentation/components/catalog-link-fields";
import { ApiError, getErrorMessage } from "@/shared/api/api-client";
import { ConfirmButton } from "@/shared/components/common/confirm-button";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import type { RepositoryDto } from "../../application/dtos/repository-dtos";
import {
  useLinkRepository,
  useRemoveRepository,
} from "../hooks/use-repository-queries";

const text = messages.repositories;

function LinkForm({ repository }: { repository: RepositoryDto }) {
  const [value, setValue] = useState({
    projectId: repository.project?.id ?? "",
    componentId: repository.component?.id ?? "",
  });
  const link = useLinkRepository(repository.id);
  const errorCodes = link.error instanceof ApiError ? link.error.fields : {};

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        link.mutate(
          {
            projectId: value.projectId || null,
            componentId: value.componentId || null,
          },
          { onSuccess: () => toast.success(text.link.saved) },
        );
      }}
    >
      <CatalogLinkFields
        value={value}
        onChange={setValue}
        current={repository}
        errorCodes={errorCodes}
      />
      {link.isError && Object.keys(errorCodes).length === 0 && (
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
  const remove = useRemoveRepository(repository.id);
  const { removing, action, confirmTitle, description, done } = text.remove;

  return (
    <>
      <p className="mb-4 max-w-[65ch] text-muted-foreground">{description}</p>
      <ConfirmButton
        label={action}
        title={confirmTitle(repository.fullName)}
        description={description}
        confirmLabel={action}
        pendingLabel={removing}
        mutation={remove}
        onDone={() => {
          toast.success(done(repository.fullName));
          router.replace("/repositories");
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

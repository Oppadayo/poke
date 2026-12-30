import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useController, useForm } from "react-hook-form";
import { toast } from "sonner";
import { ApiError } from "@/shared/api/api-client";
import { applyServerErrors } from "@/shared/forms/apply-server-errors";
import { messages } from "@/shared/i18n";
import type { EnvironmentDto } from "../../application/environment-dtos";
import { environmentFormSchema } from "../../application/environment-schemas";
import { useSaveEnvironment } from "../hooks/use-environment-queries";

export function useEnvironmentForm(environment?: EnvironmentDto) {
  const router = useRouter();
  const save = useSaveEnvironment(environment?.id);
  const [projectId, setProjectId] = useState(environment?.project.id ?? "");
  const form = useForm({
    resolver: zodResolver(environmentFormSchema),
    defaultValues: {
      componentId: environment?.component.id ?? "",
      name: environment?.name ?? "",
      kind: environment?.kind ?? "production",
      url: environment?.url ?? "",
      healthUrl: environment?.healthUrl ?? "",
      hosting: environment?.hosting ?? "",
      description: environment?.description ?? "",
    },
  });
  const component = useController({
    control: form.control,
    name: "componentId",
  });

  const submit = form.handleSubmit(async (data) => {
    try {
      const saved = await save.mutateAsync(data);
      toast.success(messages.environments.saved(saved.name));
      router.push(`/environments/${saved.id}`);
      router.refresh();
    } catch (error) {
      const isDuplicate =
        error instanceof ApiError && error.code === "conflict";
      applyServerErrors(
        isDuplicate
          ? new ApiError("conflict", { name: "duplicate_name" })
          : error,
        form.getValues(),
        form.setError,
      );
    }
  });

  return {
    register: form.register,
    errors: form.formState.errors,
    isSaving: form.formState.isSubmitting,
    link: { projectId, componentId: component.field.value },
    linkRef: component.field.ref,
    changeLink(link: { projectId: string; componentId: string }) {
      setProjectId(link.projectId);
      component.field.onChange(link.componentId);
    },
    submit,
  };
}

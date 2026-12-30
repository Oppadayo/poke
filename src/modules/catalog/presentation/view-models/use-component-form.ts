import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { messages } from "@/shared/i18n";
import type { ComponentDto } from "../../application/dtos/catalog-dtos";
import { componentFormSchema } from "../../application/schemas/component-schemas";
import { slugify } from "../../domain/slug";
import { useSaveComponent } from "../hooks/use-catalog-queries";
import { applyServerErrors } from "@/shared/forms/apply-server-errors";

interface Options {
  projectId: string;
  component?: ComponentDto;
  onSaved: () => void;
}

export function useComponentForm({ projectId, component, onSaved }: Options) {
  const save = useSaveComponent(projectId, component?.id);
  const form = useForm({
    resolver: zodResolver(componentFormSchema),
    defaultValues: {
      name: component?.name ?? "",
      slug: component?.slug ?? "",
      description: component?.description ?? "",
      type: component?.type ?? "web",
      lifecycle: component?.lifecycle ?? "experimental",
    },
  });
  const name = useWatch({ control: form.control, name: "name" });

  const submit = form.handleSubmit(async (data) => {
    try {
      const saved = await save.mutateAsync(data);
      const { created, updated } = messages.catalog.toasts;
      toast.success((component ? updated : created)(saved.name));
      onSaved();
    } catch (error) {
      applyServerErrors(error, form.getValues(), form.setError);
    }
  });

  return {
    register: form.register,
    errors: form.formState.errors,
    isSaving: form.formState.isSubmitting,
    slugPreview: slugify(name),
    submit,
  };
}

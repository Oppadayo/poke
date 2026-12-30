import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { messages } from "@/shared/i18n";
import type { ProjectDto } from "../../application/dtos/catalog-dtos";
import { projectFormSchema } from "../../application/schemas/project-schemas";
import { slugify } from "../../domain/slug";
import { useSaveProject } from "../hooks/use-catalog-queries";
import { applyServerErrors } from "@/shared/forms/apply-server-errors";

export function useProjectForm(project?: ProjectDto) {
  const router = useRouter();
  const save = useSaveProject(project?.id);
  const form = useForm({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: project?.name ?? "",
      slug: project?.slug ?? "",
      description: project?.description ?? "",
      status: project?.status ?? "active",
    },
  });
  const name = useWatch({ control: form.control, name: "name" });

  const submit = form.handleSubmit(async (data) => {
    try {
      const saved = await save.mutateAsync(data);
      const { created, updated } = messages.catalog.toasts;
      toast.success((project ? updated : created)(saved.name));
      router.push(`/catalog/${saved.slug}`);
      router.refresh();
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

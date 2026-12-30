import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useController, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { applyServerErrors } from "@/shared/forms/apply-server-errors";
import { messages } from "@/shared/i18n";
import type { DocumentationDto } from "../../application/documentation-dtos";
import { documentationFormSchema } from "../../application/documentation-schemas";
import { useSaveDocumentation } from "../hooks/use-documentation-queries";

export function useDocumentationForm(document?: DocumentationDto) {
  const router = useRouter();
  const save = useSaveDocumentation(document?.id);
  const form = useForm({
    resolver: zodResolver(documentationFormSchema),
    defaultValues: {
      title: document?.title ?? "",
      content: document?.content ?? "",
      projectId: document?.project.id ?? "",
      componentId: document?.component?.id ?? "",
    },
  });
  const { control, setValue } = form;
  const project = useController({ control, name: "projectId" });
  const componentId = useWatch({ control, name: "componentId" }) ?? "";
  const isImported = Boolean(document?.repository);

  const submit = form.handleSubmit(async (data) => {
    try {
      const saved = await save.mutateAsync({ ...data, linkOnly: isImported });
      toast.success(messages.documentation.saved(saved.title));
      router.push(`/documentation/${saved.id}`);
      router.refresh();
    } catch (error) {
      applyServerErrors(error, form.getValues(), form.setError);
    }
  });

  return {
    register: form.register,
    errors: form.formState.errors,
    isSaving: form.formState.isSubmitting,
    isImported,
    content: useWatch({ control, name: "content" }),
    link: { projectId: project.field.value, componentId },
    linkRef: project.field.ref,
    changeLink(link: { projectId: string; componentId: string }) {
      project.field.onChange(link.projectId);
      setValue("componentId", link.componentId);
    },
    submit,
  };
}

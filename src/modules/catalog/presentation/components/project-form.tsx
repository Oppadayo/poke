"use client";

import Link from "next/link";
import { Field } from "@/shared/components/common/field";
import { Button } from "@/shared/components/ui/button";
import { Input, Select, Textarea } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import type { ProjectDto } from "../../application/dtos/catalog-dtos";
import { useProjectForm } from "../view-models/use-project-form";
import { FormFooter } from "@/shared/components/common/form-footer";

const { fields, statuses, slugHint, createProject } = messages.catalog;

export function ProjectForm({ project }: { project?: ProjectDto }) {
  const { register, errors, isSaving, slugPreview, submit } =
    useProjectForm(project);

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-6">
      <Field label={fields.name} errorCode={errors.name?.message}>
        {(control) => (
          <Input
            {...control}
            {...register("name")}
            required
            maxLength={80}
            autoComplete="off"
          />
        )}
      </Field>
      <Field
        label={fields.slug}
        hint={slugHint(slugPreview)}
        errorCode={errors.slug?.message}
      >
        {(control) => (
          <Input
            {...control}
            {...register("slug")}
            maxLength={80}
            autoComplete="off"
            spellCheck={false}
            className="font-mono"
          />
        )}
      </Field>
      <Field label={fields.description} errorCode={errors.description?.message}>
        {(control) => (
          <Textarea {...control} {...register("description")} maxLength={500} />
        )}
      </Field>
      <Field
        label={fields.status}
        errorCode={errors.status?.message}
        className="max-w-60"
      >
        {(control) => (
          <Select {...control} {...register("status")} options={statuses} />
        )}
      </Field>
      <FormFooter
        isSaving={isSaving}
        submitLabel={project ? messages.actions.save : createProject}
        error={errors.root?.message}
        cancel={
          <Button asChild variant="outline">
            <Link href={project ? `/catalog/${project.slug}` : "/catalog"}>
              {messages.actions.cancel}
            </Link>
          </Button>
        }
      />
    </form>
  );
}

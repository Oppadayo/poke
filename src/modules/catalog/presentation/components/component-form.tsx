"use client";

import { Field } from "@/shared/components/common/field";
import { Button } from "@/shared/components/ui/button";
import { Input, Select, Textarea } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import type { ComponentDto } from "../../application/dtos/catalog-dtos";
import { useComponentForm } from "../view-models/use-component-form";
import { FormFooter } from "@/shared/components/common/form-footer";

const { fields, types, lifecycles, componentSlugHint, addComponent } =
  messages.catalog;

interface ComponentFormProps {
  projectId: string;
  component?: ComponentDto;
  onClose: () => void;
}

export function ComponentForm({
  projectId,
  component,
  onClose,
}: ComponentFormProps) {
  const { register, errors, isSaving, slugPreview, submit } = useComponentForm({
    projectId,
    component,
    onSaved: onClose,
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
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
        hint={componentSlugHint(slugPreview)}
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
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={fields.type} errorCode={errors.type?.message}>
          {(control) => (
            <Select {...control} {...register("type")} options={types} />
          )}
        </Field>
        <Field label={fields.lifecycle} errorCode={errors.lifecycle?.message}>
          {(control) => (
            <Select
              {...control}
              {...register("lifecycle")}
              options={lifecycles}
            />
          )}
        </Field>
      </div>
      <Field label={fields.description} errorCode={errors.description?.message}>
        {(control) => (
          <Textarea {...control} {...register("description")} maxLength={500} />
        )}
      </Field>
      <FormFooter
        isSaving={isSaving}
        submitLabel={component ? messages.actions.save : addComponent}
        error={errors.root?.message}
        cancel={
          <Button variant="outline" type="button" onClick={onClose}>
            {messages.actions.cancel}
          </Button>
        }
      />
    </form>
  );
}

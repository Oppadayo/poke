"use client";

import Link from "next/link";
import { CatalogLinkFields } from "@/modules/catalog/presentation/components/catalog-link-fields";
import { Field } from "@/shared/components/common/field";
import { FormFooter } from "@/shared/components/common/form-footer";
import { Button } from "@/shared/components/ui/button";
import { Input, Select, Textarea } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import type { EnvironmentDto } from "../../application/environment-dtos";
import { useEnvironmentForm } from "../view-models/use-environment-form";

const text = messages.environments;
const { fields } = text;

export function EnvironmentForm({
  environment,
}: {
  environment?: EnvironmentDto;
}) {
  const form = useEnvironmentForm(environment);
  const { register, errors, link } = form;
  const linkError = errors.componentId?.message;

  return (
    <form onSubmit={form.submit} noValidate className="max-w-xl space-y-6">
      {/* An environment stays in the component it was created in. */}
      {!environment && (
        <CatalogLinkFields
          value={link}
          onChange={form.changeLink}
          errorCodes={
            link.projectId
              ? { componentId: linkError }
              : { projectId: linkError }
          }
          required="component"
          focusRef={form.linkRef}
        />
      )}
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
        label={fields.kind}
        errorCode={errors.kind?.message}
        className="max-w-60"
      >
        {(control) => (
          <Select {...control} {...register("kind")} options={text.kinds} />
        )}
      </Field>
      <Field label={fields.url} errorCode={errors.url?.message}>
        {(control) => (
          <Input
            {...control}
            {...register("url")}
            type="url"
            required
            maxLength={2000}
            placeholder="https://"
            autoComplete="off"
          />
        )}
      </Field>
      <Field
        label={fields.healthUrl}
        hint={text.healthUrlHint}
        errorCode={errors.healthUrl?.message}
      >
        {(control) => (
          <Input
            {...control}
            {...register("healthUrl")}
            type="url"
            maxLength={2000}
            autoComplete="off"
          />
        )}
      </Field>
      <Field
        label={fields.hosting}
        hint={text.hostingHint}
        errorCode={errors.hosting?.message}
      >
        {(control) => (
          <Input
            {...control}
            {...register("hosting")}
            maxLength={80}
            autoComplete="off"
          />
        )}
      </Field>
      <Field label={fields.description} errorCode={errors.description?.message}>
        {(control) => (
          <Textarea {...control} {...register("description")} maxLength={500} />
        )}
      </Field>
      <FormFooter
        isSaving={form.isSaving}
        submitLabel={environment ? messages.actions.save : text.save}
        error={errors.root?.message}
        cancel={
          <Button asChild variant="outline">
            <Link
              href={
                environment
                  ? `/environments/${environment.id}`
                  : "/environments"
              }
            >
              {messages.actions.cancel}
            </Link>
          </Button>
        }
      />
    </form>
  );
}

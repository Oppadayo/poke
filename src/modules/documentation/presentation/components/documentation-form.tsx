"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { CatalogLinkFields } from "@/modules/catalog/presentation/components/catalog-link-fields";
import { Field } from "@/shared/components/common/field";
import { FormFooter } from "@/shared/components/common/form-footer";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { Button } from "@/shared/components/ui/button";
import { Input, Textarea } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import type { DocumentationDto } from "../../application/documentation-dtos";
import { useDocumentationForm } from "../view-models/use-documentation-form";

const text = messages.documentation;

const MarkdownText = dynamic(
  () =>
    import("@/shared/components/common/markdown-text").then(
      (m) => m.MarkdownText,
    ),
  { loading: () => <ListSkeleton rows={2} /> },
);

export function DocumentationForm({
  document,
}: {
  document?: DocumentationDto;
}) {
  const form = useDocumentationForm(document);
  const { register, errors, content } = form;
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  return (
    <form onSubmit={form.submit} noValidate className="max-w-3xl space-y-6">
      {form.isImported && (
        <p className="text-muted-foreground">{text.importedHint}</p>
      )}
      <CatalogLinkFields
        value={form.link}
        onChange={form.changeLink}
        current={document}
        errorCodes={{
          projectId: errors.projectId?.message,
          componentId: errors.componentId?.message,
        }}
        required="project"
        focusRef={form.linkRef}
      />
      {!form.isImported && (
        <>
          <Field label={text.fields.title} errorCode={errors.title?.message}>
            {(control) => (
              <Input
                {...control}
                {...register("title")}
                required
                maxLength={200}
                autoComplete="off"
              />
            )}
          </Field>
          <Field
            label={text.fields.content}
            errorCode={errors.content?.message}
          >
            {(control) => (
              <Textarea
                {...control}
                {...register("content")}
                required
                className="min-h-80 font-mono"
              />
            )}
          </Field>
          <Button
            type="button"
            variant="outline"
            aria-expanded={isPreviewOpen}
            onClick={() => setIsPreviewOpen(!isPreviewOpen)}
          >
            {isPreviewOpen ? text.hidePreview : text.showPreview}
          </Button>
          {isPreviewOpen && (
            <section aria-label={text.preview} className="border-t pt-4">
              {content.trim() ? (
                <MarkdownText content={content} />
              ) : (
                <p className="text-muted-foreground">{text.emptyPreview}</p>
              )}
            </section>
          )}
        </>
      )}
      <FormFooter
        isSaving={form.isSaving}
        submitLabel={document ? messages.actions.save : text.save}
        error={errors.root?.message}
        cancel={
          <Button asChild variant="outline">
            <Link
              href={
                document ? `/documentation/${document.id}` : "/documentation"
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

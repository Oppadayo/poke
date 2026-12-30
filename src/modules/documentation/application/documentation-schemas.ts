import { z } from "zod";
import { pageSchema, searchSchema } from "@/shared/schemas/pagination";

export const IMPORT_LIMIT = 50;
const CONTENT_LIMIT = 500_000;

const idSchema = z.string("required").min(1, "required");
const linkFields = {
  projectId: idSchema,
  componentId: z
    .string("invalid")
    .nullable()
    .transform((id) => id || null),
};

/** Complete document, as submitted by the form. */
export const documentationFormSchema = z.object({
  title: z.string("required").trim().min(1, "required").max(200, "too_long"),
  content: z
    .string("required")
    .max(CONTENT_LIMIT, "too_long")
    .refine((content) => content.trim() !== "", "required"),
  ...linkFields,
});

export const createDocumentationSchema = documentationFormSchema.extend({
  componentId: linkFields.componentId.default(null),
});

export const updateDocumentationSchema = documentationFormSchema
  .partial()
  .refine((data) => data.componentId === undefined || data.projectId, {
    error: "required",
    path: ["projectId"],
  });

const pathSchema = z
  .string("invalid")
  .max(1000, "too_long")
  .regex(/\.(md|markdown)$/i, "invalid")
  .refine(
    (path) =>
      path.split("/").every((part) => part && part !== "." && part !== ".."),
    "invalid",
  );

export const importDocumentationSchema = z.object({
  repositoryId: idSchema,
  paths: z
    .array(pathSchema, "invalid")
    .min(1, "required")
    .max(IMPORT_LIMIT, "too_many")
    .transform((paths) => [...new Set(paths)]),
  projectId: idSchema,
  componentId: linkFields.componentId.default(null),
});

export const listFilesSchema = z.object({ repositoryId: idSchema });

export const listDocumentationSchema = pageSchema.extend({
  q: searchSchema,
  projectId: z.string().optional(),
  componentId: z.string().optional(),
});

export type DocumentationFormData = z.output<typeof documentationFormSchema>;
export type UpdateDocumentationInput = z.output<
  typeof updateDocumentationSchema
>;
export type ImportDocumentationInput = z.output<
  typeof importDocumentationSchema
>;

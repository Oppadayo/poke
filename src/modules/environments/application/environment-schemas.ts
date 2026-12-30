import { z } from "zod";
import {
  descriptionSchema,
  nameSchema,
} from "@/modules/catalog/application/schemas/shared";
import { pageSchema, searchSchema } from "@/shared/schemas/pagination";
import { environmentKinds, environmentStatuses } from "../domain/environment";

function isWebUrl(value: string) {
  if (!URL.canParse(value)) return false;
  const { protocol, username, password } = new URL(value);
  return /^https?:$/.test(protocol) && !username && !password;
}

const urlSchema = z
  .string("required")
  .trim()
  .min(1, "required")
  .max(2000, "too_long")
  .refine(isWebUrl, "invalid_url");

const kindSchema = z.enum(environmentKinds, "invalid");
const componentSchema = z.string("required").min(1, "required");

/** Editable fields; an environment stays in the component it was created in. */
const editableFields = {
  name: nameSchema,
  kind: kindSchema,
  url: urlSchema,
  healthUrl: z
    .string("invalid")
    .trim()
    .max(2000, "too_long")
    .refine((url) => url === "" || isWebUrl(url), "invalid_url")
    .nullable()
    .transform((url) => url || null),
  hosting: z
    .string("invalid")
    .trim()
    .max(80, "too_long")
    .nullable()
    .transform((text) => text || null),
  description: descriptionSchema,
};

/** Complete environment, as submitted by the form. */
export const environmentFormSchema = z.object({
  componentId: componentSchema,
  ...editableFields,
});

export const createEnvironmentSchema = environmentFormSchema.extend({
  healthUrl: editableFields.healthUrl.default(null),
  hosting: editableFields.hosting.default(null),
  description: editableFields.description.default(null),
});

export const updateEnvironmentSchema = z.object(editableFields).partial();

export const listEnvironmentsSchema = pageSchema.extend({
  q: searchSchema,
  kind: kindSchema.optional(),
  status: z.enum(environmentStatuses, "invalid").optional(),
  projectId: z.string().optional(),
  componentId: z.string().optional(),
});

export type EnvironmentFormData = z.output<typeof environmentFormSchema>;
export type UpdateEnvironmentInput = z.output<typeof updateEnvironmentSchema>;

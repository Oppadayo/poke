import { z } from "zod";
import { pageSchema, searchSchema } from "@/shared/schemas/pagination";
import {
  componentLifecycles,
  componentTypes,
} from "../../domain/entities/component";
import { descriptionSchema, nameSchema, slugSchema } from "./shared";

const typeSchema = z.enum(componentTypes, "invalid");
const lifecycleSchema = z.enum(componentLifecycles, "invalid");

/** Complete component, as submitted by the form. */
export const componentFormSchema = z.object({
  name: nameSchema,
  slug: slugSchema,
  description: descriptionSchema,
  type: typeSchema,
  lifecycle: lifecycleSchema,
});

export const createComponentSchema = z.object({
  projectId: z.string("required").min(1, "required"),
  name: nameSchema,
  slug: slugSchema.optional(),
  description: descriptionSchema.default(null),
  type: typeSchema,
  lifecycle: lifecycleSchema.default("experimental"),
});

/** Components stay in the project they were created in. */
export const updateComponentSchema = componentFormSchema.partial();

export const listComponentsSchema = pageSchema.extend({
  projectId: z.string().optional(),
  q: searchSchema,
  type: typeSchema.optional(),
  lifecycle: lifecycleSchema.optional(),
});

export type CreateComponentInput = z.output<typeof createComponentSchema>;
export type UpdateComponentInput = z.output<typeof updateComponentSchema>;

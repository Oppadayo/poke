import { z } from "zod";
import { pageSchema, searchSchema } from "@/shared/schemas/pagination";
import { projectStatuses } from "../../domain/entities/project";
import { descriptionSchema, nameSchema, slugSchema } from "./shared";

const statusSchema = z.enum(projectStatuses, "invalid");

/** Complete project, as submitted by the form. */
export const projectFormSchema = z.object({
  name: nameSchema,
  slug: slugSchema,
  description: descriptionSchema,
  status: statusSchema,
});

export const createProjectSchema = z.object({
  name: nameSchema,
  slug: slugSchema.optional(),
  description: descriptionSchema.default(null),
  status: statusSchema.default("active"),
});

export const updateProjectSchema = projectFormSchema.partial();

export const listProjectsSchema = pageSchema.extend({
  q: searchSchema,
  status: statusSchema.optional(),
});

export type CreateProjectInput = z.output<typeof createProjectSchema>;
export type UpdateProjectInput = z.output<typeof updateProjectSchema>;

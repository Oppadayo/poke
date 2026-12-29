import { z } from "zod";
import { pageSchema, searchSchema } from "@/shared/schemas/pagination";
import {
  gitProviders,
  itemStates,
  repositoryVisibilities,
} from "@/modules/integrations/domain/git-provider";

export const IMPORT_LIMIT = 50;

const fullNameSchema = z
  .string("invalid")
  .regex(/^[\w.-]+\/[\w.-]+$/, "invalid")
  .refine((name) => !name.split("/").some((part) => /^\.+$/.test(part)), {
    error: "invalid",
  });

const idSchema = z.string("invalid").min(1, "required");

export const importRepositoriesSchema = z.object({
  provider: z.enum(gitProviders, "invalid").default("github"),
  fullNames: z
    .array(fullNameSchema, "invalid")
    .min(1, "required")
    .max(IMPORT_LIMIT, "too_many")
    .transform((names) => [...new Set(names)]),
  /** Where the repositories go in the catalog. */
  destination: z
    .discriminatedUnion("type", [
      z.object({ type: z.literal("none") }),
      z.object({ type: z.literal("new_projects") }),
      z.object({ type: z.literal("project"), projectId: idSchema }),
    ])
    .default({ type: "none" }),
});

export const linkRepositorySchema = z
  .object({
    projectId: idSchema.nullable(),
    componentId: idSchema.nullable().default(null),
  })
  .refine((link) => link.projectId || !link.componentId, {
    error: "required",
    path: ["projectId"],
  });

export const listRepositoriesSchema = pageSchema.extend({
  q: searchSchema,
  visibility: z.enum(repositoryVisibilities, "invalid").optional(),
  language: z.string().max(100, "too_long").optional(),
  projectId: z.string().optional(),
});

export const activitySchema = pageSchema.pick({ page: true });

export const itemActivitySchema = activitySchema.extend({
  state: z.enum(itemStates, "invalid").default("open"),
});

export const releaseActivitySchema = activitySchema.extend({
  kind: z.enum(["releases", "tags"], "invalid").default("releases"),
});

export type ImportRepositoriesInput = z.output<typeof importRepositoriesSchema>;
export type LinkRepositoryInput = z.output<typeof linkRepositorySchema>;

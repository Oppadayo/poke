import { z } from "zod";

export const searchSchema = z.string().trim().max(100, "too_long").optional();

export const pageSchema = z.object({
  page: z.coerce.number("invalid").int("invalid").min(1, "invalid").default(1),
  pageSize: z.coerce
    .number("invalid")
    .int("invalid")
    .min(1, "invalid")
    .max(100, "invalid")
    .default(20),
});

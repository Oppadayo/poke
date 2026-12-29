import { z } from "zod";
import { SLUG_MAX_LENGTH, SLUG_PATTERN } from "../../domain/slug";

// Messages are error codes, translated by the interface.
export const nameSchema = z
  .string("required")
  .trim()
  .min(1, "required")
  .max(80, "too_long");

/** An empty slug asks the server to derive one from the name. */
export const slugSchema = z
  .string("invalid")
  .trim()
  .max(SLUG_MAX_LENGTH, "too_long")
  .refine((slug) => slug === "" || SLUG_PATTERN.test(slug), "invalid_slug");

export const descriptionSchema = z
  .string("invalid")
  .trim()
  .max(500, "too_long")
  .nullable()
  .transform((text) => text || null);

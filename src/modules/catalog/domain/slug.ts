import { AppError } from "@/core/errors/app-error";
import { foldText } from "@/shared/utils/text";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX_LENGTH = 80;

/** Slugs that would collide with catalog routes. */
const RESERVED_PROJECT_SLUGS = ["new"];

export function slugify(text: string): string {
  return foldText(text)
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/^-+|-+$/g, "");
}

/** Uses the given slug or derives one from the name. */
export function resolveSlug(name: string, slug?: string): string {
  const resolved = slug || slugify(name);
  if (!resolved) throw new AppError("validation_error", { slug: "required" });
  return resolved;
}

export function resolveProjectSlug(name: string, slug?: string): string {
  const resolved = resolveSlug(name, slug);
  if (RESERVED_PROJECT_SLUGS.includes(resolved)) {
    throw new AppError("validation_error", { slug: "reserved" });
  }
  return resolved;
}

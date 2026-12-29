import { slugify } from "../../domain/slug";

/**
 * SQLite only ignores case for ASCII. Matching the slug as well makes the
 * search ignore accents in names.
 */
export function searchConditions(q: string | undefined) {
  if (!q) return undefined;
  const slug = slugify(q);
  return [
    { name: { contains: q } },
    { description: { contains: q } },
    ...(slug ? [{ slug: { contains: slug } }] : []),
  ];
}

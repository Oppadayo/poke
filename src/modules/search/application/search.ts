import { z } from "zod";

const RESULTS_PER_GROUP = 5;

export const searchQuerySchema = z.object({
  q: z.string("required").trim().min(2, "too_short").max(100, "too_long"),
});

export const searchGroups = [
  "projects",
  "components",
  "repositories",
  "documentation",
  "environments",
] as const;
export type SearchGroup = (typeof searchGroups)[number];

export interface SearchResult {
  id: string;
  title: string;
  /** Where the record belongs, or the text that matched. */
  detail: string | null;
  href: string;
}

export type SearchResults = Record<SearchGroup, SearchResult[]>;

/** Each module searches its own data. */
export type SearchSources = Record<
  SearchGroup,
  (q: string, limit: number) => Promise<SearchResult[]>
>;

export function createSearch(sources: SearchSources) {
  return async (q: string): Promise<SearchResults> =>
    Object.fromEntries(
      await Promise.all(
        searchGroups.map(async (group) => [
          group,
          await sources[group](q, RESULTS_PER_GROUP),
        ]),
      ),
    );
}

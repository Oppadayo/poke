import type { CatalogLink } from "@/modules/catalog/application/use-cases/validate-link";
import type { Page, PageRequest } from "@/shared/types/page";

export interface DocumentationSummary {
  id: string;
  title: string;
  project: { id: string; name: string; slug: string };
  component: { id: string; name: string } | null;
  /** `null` for documents written in Poke. */
  repository: { id: string; fullName: string } | null;
  path: string | null;
  importedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Documentation extends DocumentationSummary {
  content: string;
  /** Page of the original file, which relative links refer to. */
  sourceUrl: string | null;
  imageBaseUrl: string | null;
}

export interface DocumentationLink extends CatalogLink {
  projectId: string;
}

export type DocumentationContent = Pick<Documentation, "title" | "content">;

export interface ImportedContent extends DocumentationContent {
  sourceUrl: string;
  imageBaseUrl: string | null;
}

export interface DocumentationFilter extends PageRequest {
  q?: string;
  projectId?: string;
  componentId?: string;
}

/**
 * Writes throw `AppError`: `conflict` for a file that was already imported and
 * `not_found` for an unknown document.
 */
export interface DocumentationRepository {
  /** Ordered by project, then component, then title. */
  list(filter: DocumentationFilter): Promise<Page<DocumentationSummary>>;
  search(q: string, limit: number): Promise<Documentation[]>;
  findById(id: string): Promise<Documentation | null>;
  listImported(
    repositoryId?: string,
  ): Promise<{ id: string; repositoryId: string; path: string }[]>;
  create(
    data: DocumentationContent & DocumentationLink,
  ): Promise<{ id: string }>;
  import(
    source: { repositoryId: string; path: string },
    data: ImportedContent & DocumentationLink,
  ): Promise<void>;
  update(
    id: string,
    data: Partial<DocumentationContent & DocumentationLink>,
  ): Promise<void>;
  refresh(id: string, data: ImportedContent): Promise<void>;
  delete(id: string): Promise<void>;
}

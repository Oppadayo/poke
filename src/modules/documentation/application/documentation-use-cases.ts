import { AppError, hasErrorCode } from "@/core/errors/app-error";
import type { CatalogLink } from "@/modules/catalog/application/use-cases/validate-link";
import type { GitProvider } from "@/modules/integrations/domain/git-provider";
import { mapLimited } from "@/shared/utils/map-limited";
import type {
  DocumentationContent,
  DocumentationFilter,
  DocumentationLink,
  DocumentationRepository,
  ImportedContent,
} from "../domain/documentation";
import { getMarkdownTitle, getSnippet } from "../domain/markdown";
import type { FileResultDto, RefreshResultDto } from "./documentation-dtos";
import type {
  ImportDocumentationInput,
  UpdateDocumentationInput,
} from "./documentation-schemas";

const CONCURRENT_READS = 4;

interface Dependencies {
  documentation: DocumentationRepository;
  validateLink(link: CatalogLink): Promise<void>;
  /** Reads from the provider of an imported repository. */
  readRepository<T>(
    id: string,
    run: (provider: GitProvider, fullName: string) => Promise<T>,
  ): Promise<T>;
}

/** Problems of a single file; anything else affects all of them. */
const isFileError = (error: unknown) =>
  hasErrorCode(error, "provider_not_found", "provider_forbidden", "not_found");

export function createDocumentationUseCases({
  documentation,
  validateLink,
  readRepository,
}: Dependencies) {
  async function get(id: string) {
    const document = await documentation.findById(id);
    if (!document) throw new AppError("not_found");
    return document;
  }

  async function readFile(
    provider: GitProvider,
    fullName: string,
    path: string,
  ): Promise<ImportedContent> {
    const file = await provider.getMarkdownFile(fullName, path);
    return {
      title: getMarkdownTitle(file.content, path),
      content: file.content,
      sourceUrl: file.url,
      imageBaseUrl: file.imageBaseUrl,
    };
  }

  const refreshFile = async (item: {
    id: string;
    repositoryId: string;
    path: string;
  }) =>
    documentation.refresh(
      item.id,
      await readRepository(item.repositoryId, (provider, fullName) =>
        readFile(provider, fullName, item.path),
      ),
    );

  return {
    get,
    list: (filter: DocumentationFilter) => documentation.list(filter),
    delete: (id: string) => documentation.delete(id),

    async search(q: string, limit: number) {
      const found = await documentation.search(q, limit);
      return found.map((document) => ({
        ...document,
        snippet: getSnippet(document.content, q),
      }));
    },

    async create(input: DocumentationContent & DocumentationLink) {
      await validateLink(input);
      return get((await documentation.create(input)).id);
    },

    /** The text of an imported document can only change in its repository. */
    async update(id: string, input: UpdateDocumentationInput) {
      const { repository } = await get(id);
      if (repository && (input.title ?? input.content) !== undefined) {
        throw new AppError("validation_error", { content: "imported" });
      }
      const { projectId, componentId = null, ...content } = input;
      const link = projectId ? { projectId, componentId } : undefined;
      if (link) await validateLink(link);
      await documentation.update(id, { ...content, ...link });
      return get(id);
    },

    async listFiles(repositoryId: string) {
      const [files, imported] = await Promise.all([
        readRepository(repositoryId, (provider, fullName) =>
          provider.listMarkdownFiles(fullName),
        ),
        documentation.listImported(repositoryId),
      ]);
      const paths = new Set(imported.map((item) => item.path));
      return {
        isTruncated: files.isTruncated,
        items: files.items.map((file) => ({
          ...file,
          isImported: paths.has(file.path),
        })),
      };
    },

    /** One failure does not stop the others; each file has a result. */
    async import({
      repositoryId,
      paths,
      ...link
    }: ImportDocumentationInput): Promise<FileResultDto[]> {
      await validateLink(link);
      return readRepository(repositoryId, (provider, fullName) =>
        mapLimited(paths, CONCURRENT_READS, async (path) => {
          try {
            const content = await readFile(provider, fullName, path);
            await documentation.import(
              { repositoryId, path },
              { ...content, ...link },
            );
            return { path, status: "imported" as const };
          } catch (error) {
            if (hasErrorCode(error, "conflict")) {
              return { path, status: "already_imported" as const };
            }
            if (!(error instanceof AppError) || !isFileError(error)) {
              throw error;
            }
            const status = "failed" as const;
            return { path, status, errorCode: error.code };
          }
        }),
      );
    },

    async refresh(id: string) {
      const { repository, path } = await get(id);
      if (!repository || !path) throw new AppError("not_found");
      await refreshFile({ id, repositoryId: repository.id, path });
      return get(id);
    },

    async refreshAll(): Promise<RefreshResultDto> {
      const failed: string[] = [];
      const imported = await documentation.listImported();
      await mapLimited(imported, CONCURRENT_READS, async (item) => {
        try {
          await refreshFile(item);
        } catch (error) {
          if (!isFileError(error)) throw error;
          failed.push(item.path);
        }
      });
      return { updated: imported.length - failed.length, failed };
    },
  };
}

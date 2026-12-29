import { AppError, hasErrorCode } from "@/core/errors/app-error";
import type { IntegrationUseCases } from "@/modules/integrations/application/integration-use-cases";
import type {
  GitProvider,
  GitProviderId,
  RemoteRepository,
} from "@/modules/integrations/domain/git-provider";
import { mapLimited } from "@/shared/utils/map-limited";
import type {
  RepositoryFilter,
  RepositoryRepository,
} from "../../domain/repository";
import type { ImportResultDto } from "../dtos/repository-dtos";
import type {
  ImportRepositoriesInput,
  LinkRepositoryInput,
} from "../schemas/repository-schemas";

const CONCURRENT_IMPORTS = 4;
const SUMMARY_ITEMS = 5;

/** The part of the catalog this module depends on. */
export interface CatalogGateway {
  projectExists(id: string): Promise<boolean>;
  /** Project of a component, or `null` when it does not exist. */
  findComponentProject(id: string): Promise<string | null>;
  createProject(repository: RemoteRepository): Promise<{ id: string }>;
}

export function createRepositoryUseCases(
  repositories: RepositoryRepository,
  integrations: IntegrationUseCases,
  catalog: CatalogGateway,
) {
  async function get(id: string) {
    const repository = await repositories.findById(id);
    if (!repository) throw new AppError("not_found");
    return repository;
  }

  return {
    get,
    list: (filter: RepositoryFilter) => repositories.list(filter),
    listLanguages: () => repositories.listLanguages(),
    summarize: () => repositories.summarize(SUMMARY_ITEMS),
    delete: (id: string) => repositories.delete(id),

    listAvailable: (providerId: GitProviderId) =>
      integrations.withProvider(providerId, async (provider, integration) => {
        const [available, imported] = await Promise.all([
          provider.listRepositories(),
          repositories.listSyncTargets(integration.id),
        ]);
        const importedIds = new Set(imported.map((item) => item.externalId));
        return available.map((item) => ({
          ...item,
          isImported: importedIds.has(item.externalId),
        }));
      }),

    /** One failure does not stop the others; each repository has a result. */
    import: ({ provider, fullNames, destination }: ImportRepositoriesInput) =>
      integrations.withProvider(provider, async (git, integration) => {
        const projectId =
          destination.type === "project" ? destination.projectId : null;
        if (projectId && !(await catalog.projectExists(projectId))) {
          throw new AppError("validation_error", { projectId: "not_found" });
        }

        async function importOne(fullName: string): Promise<ImportResultDto> {
          const snapshot = await git.getSnapshot(fullName);
          const { id } = await repositories.create(integration.id, snapshot, {
            projectId,
            componentId: null,
          });
          if (destination.type !== "new_projects") {
            return { fullName, status: "imported" };
          }
          try {
            const project = await catalog.createProject(snapshot);
            await repositories.updateLink(id, {
              projectId: project.id,
              componentId: null,
            });
            return { fullName, status: "imported" };
          } catch (error) {
            if (!hasErrorCode(error, "conflict", "validation_error")) {
              throw error;
            }
            return { fullName, status: "imported", errorCode: "project_slug" };
          }
        }

        return mapLimited(fullNames, CONCURRENT_IMPORTS, async (fullName) => {
          try {
            return await importOne(fullName);
          } catch (error) {
            if (
              !(error instanceof AppError) ||
              error.code === "provider_unauthorized"
            ) {
              throw error;
            }
            if (error.code === "conflict") {
              return { fullName, status: "already_imported" as const };
            }
            const status = "failed" as const;
            return { fullName, status, errorCode: error.code };
          }
        });
      }),

    async link(id: string, link: LinkRepositoryInput) {
      if (link.componentId) {
        const projectId = await catalog.findComponentProject(link.componentId);
        if (projectId !== link.projectId) {
          throw new AppError("validation_error", { componentId: "not_found" });
        }
      }
      await repositories.updateLink(id, link);
      return get(id);
    },

    /** Reads development data directly from the provider; nothing is stored. */
    async read<T>(
      id: string,
      run: (provider: GitProvider, fullName: string) => Promise<T>,
    ): Promise<T> {
      const { provider, fullName } = await get(id);
      return integrations.withProvider(provider, (git) => run(git, fullName));
    },
  };
}

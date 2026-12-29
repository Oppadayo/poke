import { AppError, hasErrorCode } from "@/core/errors/app-error";
import type { IntegrationUseCases } from "@/modules/integrations/application/integration-use-cases";
import type { GitProviderId } from "@/modules/integrations/domain/git-provider";
import type { IntegrationRepository } from "@/modules/integrations/domain/integration";
import { mapLimited } from "@/shared/utils/map-limited";
import type { RepositoryRepository } from "../../domain/repository";

const CONCURRENT_SYNCS = 4;

/** These affect every repository, so continuing would be pointless. */
const isBlocking = (error: unknown) =>
  !(error instanceof AppError) ||
  hasErrorCode(error, "provider_unauthorized", "provider_rate_limited");

/** Updates every imported repository. Running it again has the same effect. */
export function createSyncRepositories(
  repositories: RepositoryRepository,
  integrations: IntegrationUseCases,
  history: Pick<IntegrationRepository, "startSync" | "finishSync">,
) {
  return (providerId: GitProviderId) =>
    integrations.withProvider(providerId, async (provider, integration) => {
      const sync = await history.startSync(integration.id);
      const failed: string[] = [];
      let recordsProcessed = 0;

      try {
        const targets = await repositories.listSyncTargets(integration.id);
        await mapLimited(targets, CONCURRENT_SYNCS, async (target) => {
          try {
            const snapshot = await provider.getSnapshot(target.fullName);
            // The name may now belong to a different repository.
            if (snapshot.externalId !== target.externalId) {
              throw new AppError("provider_not_found");
            }
            await repositories.updateSnapshot(target.id, snapshot);
            recordsProcessed++;
          } catch (error) {
            if (isBlocking(error)) throw error;
            failed.push(target.fullName);
          }
        });
      } catch (error) {
        await history.finishSync(sync.id, {
          status: "failed",
          recordsProcessed,
          errorMessage:
            error instanceof AppError ? error.code : "internal_error",
        });
        throw error;
      }

      return history.finishSync(sync.id, {
        status:
          failed.length === 0
            ? "success"
            : recordsProcessed > 0
              ? "partial"
              : "failed",
        recordsProcessed,
        errorMessage: failed.length > 0 ? failed.sort().join(", ") : null,
      });
    });
}

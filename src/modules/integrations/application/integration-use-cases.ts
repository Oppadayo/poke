import { AppError, hasErrorCode } from "@/core/errors/app-error";
import type { GitProvider, GitProviderId } from "../domain/git-provider";
import type { Integration, IntegrationRepository } from "../domain/integration";

const HISTORY_LENGTH = 10;

/** Returns `null` while the provider has no credential on the server. */
export type CreateProvider = (id: GitProviderId) => GitProvider | null;

export function createIntegrationUseCases(
  integrations: IntegrationRepository,
  createProvider: CreateProvider,
) {
  function requireProvider(id: GitProviderId) {
    const provider = createProvider(id);
    if (!provider) throw new AppError("integration_not_configured");
    return provider;
  }

  /** Remembers a rejected credential, so the interface can ask for a new one. */
  async function trackCredential<T>(
    integration: Integration | null,
    run: () => Promise<T>,
  ): Promise<T> {
    try {
      return await run();
    } catch (error) {
      if (integration && hasErrorCode(error, "provider_unauthorized")) {
        await integrations.setStatus(integration.id, "unauthorized");
      }
      throw error;
    }
  }

  return {
    async getStatus(id: GitProviderId) {
      const integration = await integrations.find(id);
      return {
        isConfigured: createProvider(id) !== null,
        integration,
        syncs: integration
          ? await integrations.listSyncs(integration.id, HISTORY_LENGTH)
          : [],
      };
    },

    /** Also used to validate the credential of an existing connection. */
    async connect(id: GitProviderId) {
      const provider = requireProvider(id);
      const existing = await integrations.find(id);
      const account = await trackCredential(
        existing?.status === "connected" ? existing : null,
        () => provider.getAccount(),
      );
      return integrations.connect(id, account);
    },

    /** Imported repositories and their links to the catalog are kept. */
    async disconnect(id: GitProviderId) {
      const integration = await integrations.find(id);
      if (!integration) throw new AppError("integration_not_connected");
      await integrations.setStatus(integration.id, "disconnected");
    },

    async withProvider<T>(
      id: GitProviderId,
      run: (provider: GitProvider, integration: Integration) => Promise<T>,
    ): Promise<T> {
      const provider = requireProvider(id);
      const integration = await integrations.find(id);
      if (!integration || integration.status === "disconnected") {
        throw new AppError("integration_not_connected");
      }
      if (integration.status === "unauthorized") {
        throw new AppError("provider_unauthorized");
      }
      return trackCredential(integration, () => run(provider, integration));
    },
  };
}

export type IntegrationUseCases = ReturnType<typeof createIntegrationUseCases>;

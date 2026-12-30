import { AppError } from "@/core/errors/app-error";
import { mapLimited } from "@/shared/utils/map-limited";
import type {
  EnvironmentFilter,
  EnvironmentRepository,
  HealthProbe,
} from "../domain/environment";
import type {
  EnvironmentFormData,
  UpdateEnvironmentInput,
} from "./environment-schemas";

const CONCURRENT_CHECKS = 5;
const HISTORY_LENGTH = 20;

export function createEnvironmentUseCases(
  environments: EnvironmentRepository,
  probe: HealthProbe,
) {
  async function get(id: string) {
    const environment = await environments.findById(id);
    if (!environment) throw new AppError("not_found");
    return environment;
  }

  return {
    get,
    list: (filter: EnvironmentFilter) => environments.list(filter),
    delete: (id: string) => environments.delete(id),

    async create({ componentId, ...data }: EnvironmentFormData) {
      return get((await environments.create(componentId, data)).id);
    },

    async update(id: string, data: UpdateEnvironmentInput) {
      await environments.update(id, data);
      return get(id);
    },

    async listChecks(id: string) {
      await get(id);
      return environments.listChecks(id, HISTORY_LENGTH);
    },

    async check(id: string) {
      const { url, healthUrl } = await get(id);
      await environments.recordCheck(id, await probe(healthUrl ?? url));
      return get(id);
    },

    async checkAll() {
      const targets = await environments.listTargets();
      await mapLimited(targets, CONCURRENT_CHECKS, async ({ id, url }) =>
        environments.recordCheck(id, await probe(url)),
      );
      return environments.countByStatus();
    },

    async summarize() {
      const [byStatus, down] = await Promise.all([
        environments.countByStatus(),
        environments.listDown(),
      ]);
      const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
      return { total, byStatus, down };
    },
  };
}

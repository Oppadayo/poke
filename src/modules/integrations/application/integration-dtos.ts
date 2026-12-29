import { serialize, type Serialized } from "@/shared/utils/serialize";
import type { Integration, SyncRecord } from "../domain/integration";

export type IntegrationDto = Serialized<Integration>;
export type SyncDto = Serialized<SyncRecord>;

export interface IntegrationStatusDto {
  isConfigured: boolean;
  integration: IntegrationDto | null;
  syncs: SyncDto[];
}

interface Status {
  isConfigured: boolean;
  integration: Integration | null;
  syncs: SyncRecord[];
}

export const toStatusDto = (status: Status): IntegrationStatusDto => ({
  isConfigured: status.isConfigured,
  integration: status.integration && serialize(status.integration),
  syncs: status.syncs.map(serialize),
});

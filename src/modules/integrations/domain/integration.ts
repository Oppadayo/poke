import type { GitProviderId } from "./git-provider";

export type IntegrationStatus = "connected" | "disconnected" | "unauthorized";
export type SyncStatus = "running" | "success" | "partial" | "failed";

export interface Integration {
  id: string;
  provider: GitProviderId;
  username: string;
  avatarUrl: string | null;
  status: IntegrationStatus;
  lastSyncAt: Date | null;
}

export interface SyncRecord {
  id: string;
  status: SyncStatus;
  recordsProcessed: number;
  /** An error code, or the names of the repositories that failed. */
  errorMessage: string | null;
  startedAt: Date;
  finishedAt: Date | null;
}

export type SyncResult = Pick<
  SyncRecord,
  "status" | "recordsProcessed" | "errorMessage"
>;

export interface IntegrationRepository {
  find(provider: GitProviderId): Promise<Integration | null>;
  /** One integration per provider: connecting again updates the same record. */
  connect(
    provider: GitProviderId,
    account: Pick<Integration, "username" | "avatarUrl">,
  ): Promise<Integration>;
  setStatus(id: string, status: IntegrationStatus): Promise<void>;

  listSyncs(integrationId: string, limit: number): Promise<SyncRecord[]>;
  /** Throws `sync_in_progress` while another sync is running. */
  startSync(integrationId: string): Promise<SyncRecord>;
  finishSync(id: string, result: SyncResult): Promise<SyncRecord>;
}

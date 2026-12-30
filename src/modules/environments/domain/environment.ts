import type { Page, PageRequest } from "@/shared/types/page";

export const environmentKinds = [
  "development",
  "staging",
  "production",
] as const;
export type EnvironmentKind = (typeof environmentKinds)[number];

export const environmentStatuses = [
  "unchecked",
  "up",
  "down",
  "blocked",
] as const;
export type EnvironmentStatus = (typeof environmentStatuses)[number];

/** `blocked` means the address was refused, so nothing was requested. */
export interface ProbeResult {
  status: Exclude<EnvironmentStatus, "unchecked">;
  httpStatus: number | null;
  latencyMs: number | null;
  errorCode: string | null;
}

/** Requests a URL without ever throwing for network failures. */
export type HealthProbe = (url: string) => Promise<ProbeResult>;

export interface HealthCheck extends ProbeResult {
  id: string;
  /** ISO string. */
  checkedAt: string;
}

export interface EnvironmentData {
  name: string;
  kind: EnvironmentKind;
  url: string;
  /** Address to check when it differs from `url`. */
  healthUrl: string | null;
  hosting: string | null;
  description: string | null;
}

export interface Environment extends EnvironmentData {
  id: string;
  status: EnvironmentStatus;
  lastCheckedAt: Date | null;
  latestCheck: HealthCheck | null;
  component: { id: string; name: string };
  project: { id: string; name: string; slug: string };
  createdAt: Date;
  updatedAt: Date;
}

export interface EnvironmentFilter extends PageRequest {
  q?: string;
  kind?: EnvironmentKind;
  status?: EnvironmentStatus;
  projectId?: string;
  componentId?: string;
}

/**
 * Writes throw `AppError`: `conflict` for a name already used in the component,
 * `not_found` for an unknown environment and `validation_error` for an unknown
 * component.
 */
export interface EnvironmentRepository {
  /** Ordered by project, then component, then name. */
  list(filter: EnvironmentFilter): Promise<Page<Environment>>;
  listTargets(): Promise<{ id: string; url: string }[]>;
  countByStatus(): Promise<Record<EnvironmentStatus, number>>;
  listDown(): Promise<Environment[]>;
  findById(id: string): Promise<Environment | null>;
  create(componentId: string, data: EnvironmentData): Promise<{ id: string }>;
  /** A new address discards the current status, but not the history. */
  update(id: string, data: Partial<EnvironmentData>): Promise<void>;
  delete(id: string): Promise<void>;
  listChecks(id: string, limit: number): Promise<HealthCheck[]>;
  /** Ignores environments deleted during the check. */
  recordCheck(id: string, result: ProbeResult): Promise<void>;
}

import { apiRequest, toQuery } from "@/shared/api/api-client";
import type { Page } from "@/shared/types/page";
import type { EnvironmentDto } from "../../application/environment-dtos";
import type {
  EnvironmentFormData,
  UpdateEnvironmentInput,
} from "../../application/environment-schemas";
import type {
  EnvironmentKind,
  EnvironmentStatus,
  HealthCheck,
} from "../../domain/environment";

export interface EnvironmentListParams {
  q?: string;
  kind?: EnvironmentKind;
  status?: EnvironmentStatus;
  projectId?: string;
  page: number;
}

const BASE = "/api/environments";

export const environmentsApi = {
  list: (params: EnvironmentListParams) =>
    apiRequest<Page<EnvironmentDto>>(`${BASE}?${toQuery({ ...params })}`),
  get: (id: string) => apiRequest<EnvironmentDto>(`${BASE}/${id}`),
  create: (body: EnvironmentFormData) =>
    apiRequest<EnvironmentDto>(BASE, { method: "POST", body }),
  update: (id: string, body: UpdateEnvironmentInput) =>
    apiRequest<EnvironmentDto>(`${BASE}/${id}`, { method: "PATCH", body }),
  remove: (id: string) =>
    apiRequest<void>(`${BASE}/${id}`, { method: "DELETE" }),
  check: (id: string) =>
    apiRequest<EnvironmentDto>(`${BASE}/${id}/check`, {
      method: "POST",
      body: {},
    }),
  checkAll: () =>
    apiRequest<Record<EnvironmentStatus, number>>(`${BASE}/check`, {
      method: "POST",
      body: {},
    }),
  listChecks: (id: string) =>
    apiRequest<{ items: HealthCheck[] }>(`${BASE}/${id}/checks`),
};

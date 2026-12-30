import { apiRequest, toQuery } from "@/shared/api/api-client";
import type { Page } from "@/shared/types/page";
import type {
  ComponentDto,
  ProjectDto,
} from "../../application/dtos/catalog-dtos";
import type { z } from "zod";
import type { componentFormSchema } from "../../application/schemas/component-schemas";
import type { projectFormSchema } from "../../application/schemas/project-schemas";
import type { ProjectStatus } from "../../domain/entities/project";

export type ProjectFormData = z.output<typeof projectFormSchema>;
export type ComponentFormData = z.output<typeof componentFormSchema>;

export interface ProjectListParams {
  q: string;
  status?: ProjectStatus;
  page: number;
}

/** Largest page the API returns. */
const MAX_OPTIONS = 100;

export const projectsApi = {
  listOptions: () =>
    apiRequest<Page<ProjectDto>>(
      `/api/projects?${toQuery({ pageSize: MAX_OPTIONS })}`,
    ),
  list: (params: ProjectListParams) =>
    apiRequest<Page<ProjectDto>>(`/api/projects?${toQuery({ ...params })}`),
  create: (body: ProjectFormData) =>
    apiRequest<ProjectDto>("/api/projects", { method: "POST", body }),
  update: (id: string, body: ProjectFormData) =>
    apiRequest<ProjectDto>(`/api/projects/${id}`, { method: "PATCH", body }),
  delete: (id: string) =>
    apiRequest<void>(`/api/projects/${id}`, { method: "DELETE" }),
};

export const componentsApi = {
  listOptions: (projectId: string) =>
    apiRequest<Page<ComponentDto>>(
      `/api/components?${toQuery({ projectId, pageSize: MAX_OPTIONS })}`,
    ),
  list: (projectId: string, page: number) =>
    apiRequest<Page<ComponentDto>>(
      `/api/components?${toQuery({ projectId, page })}`,
    ),
  create: (projectId: string, body: ComponentFormData) =>
    apiRequest<ComponentDto>("/api/components", {
      method: "POST",
      body: { ...body, projectId },
    }),
  update: (id: string, body: ComponentFormData) =>
    apiRequest<ComponentDto>(`/api/components/${id}`, {
      method: "PATCH",
      body,
    }),
  delete: (id: string) =>
    apiRequest<void>(`/api/components/${id}`, { method: "DELETE" }),
};

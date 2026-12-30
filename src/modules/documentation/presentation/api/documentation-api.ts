import { apiRequest, toQuery } from "@/shared/api/api-client";
import type { Page } from "@/shared/types/page";
import type {
  DocumentationDto,
  DocumentationSummaryDto,
  FileListDto,
  FileResultDto,
  RefreshResultDto,
} from "../../application/documentation-dtos";
import type {
  DocumentationFormData,
  ImportDocumentationInput,
} from "../../application/documentation-schemas";

export interface DocumentationListParams {
  q?: string;
  projectId?: string;
  page: number;
}

const BASE = "/api/documentation";

export const documentationApi = {
  list: (params: DocumentationListParams) =>
    apiRequest<Page<DocumentationSummaryDto>>(
      `${BASE}?${toQuery({ ...params })}`,
    ),
  listFiles: (repositoryId: string) =>
    apiRequest<FileListDto>(`${BASE}/files?${toQuery({ repositoryId })}`),
  create: (body: DocumentationFormData) =>
    apiRequest<DocumentationDto>(BASE, { method: "POST", body }),
  update: (id: string, body: Partial<DocumentationFormData>) =>
    apiRequest<DocumentationDto>(`${BASE}/${id}`, { method: "PATCH", body }),
  remove: (id: string) =>
    apiRequest<void>(`${BASE}/${id}`, { method: "DELETE" }),
  import: (body: ImportDocumentationInput) =>
    apiRequest<{ results: FileResultDto[] }>(`${BASE}/import`, {
      method: "POST",
      body,
    }),
  refresh: (id: string) =>
    apiRequest<DocumentationDto>(`${BASE}/${id}/refresh`, {
      method: "POST",
      body: {},
    }),
  refreshAll: () =>
    apiRequest<RefreshResultDto>(`${BASE}/refresh`, {
      method: "POST",
      body: {},
    }),
};

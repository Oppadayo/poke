import type {
  ItemState,
  RemoteBranch,
  RemoteCommit,
  RemoteIssue,
  RemoteLanguage,
  RemotePage,
  RemotePipelineRun,
  RemotePullRequest,
  RemoteDocument,
  RemoteRelease,
  RemoteTag,
  RepositoryVisibility,
} from "@/modules/integrations/domain/git-provider";
import { apiRequest, toQuery } from "@/shared/api/api-client";
import type {
  AvailableRepositoryDto,
  ImportResultDto,
  RepositoryDto,
  RepositoryListDto,
} from "../../application/dtos/repository-dtos";
import type {
  ImportRepositoriesInput,
  LinkRepositoryInput,
} from "../../application/schemas/repository-schemas";

export interface RepositoryListParams {
  q?: string;
  visibility?: RepositoryVisibility;
  language?: string;
  projectId?: string;
  page: number;
  pageSize?: number;
}

export type ImportRequest = Pick<
  ImportRepositoriesInput,
  "fullNames" | "destination"
>;

/** Lists read from the provider, by the name of their endpoint. */
export interface ActivityItems {
  commits: RemoteCommit;
  branches: RemoteBranch;
  "pull-requests": RemotePullRequest;
  issues: RemoteIssue;
  actions: RemotePipelineRun;
  releases: RemoteRelease;
  tags: RemoteTag;
}
export type ActivityKind = keyof ActivityItems;

const BASE = "/api/repositories";

export const repositoriesApi = {
  list: (params: RepositoryListParams) =>
    apiRequest<RepositoryListDto>(`${BASE}?${toQuery({ ...params })}`),
  get: (id: string) => apiRequest<RepositoryDto>(`${BASE}/${id}`),
  listAvailable: () =>
    apiRequest<{ items: AvailableRepositoryDto[] }>(
      "/api/integrations/github/repositories",
    ),
  import: (body: ImportRequest) =>
    apiRequest<{ results: ImportResultDto[] }>(`${BASE}/import`, {
      method: "POST",
      body,
    }),
  link: (id: string, body: LinkRepositoryInput) =>
    apiRequest<RepositoryDto>(`${BASE}/${id}`, { method: "PATCH", body }),
  remove: (id: string) =>
    apiRequest<void>(`${BASE}/${id}`, { method: "DELETE" }),
  languages: (id: string) =>
    apiRequest<RemoteLanguage[]>(`${BASE}/${id}/languages`),
  readme: (id: string) =>
    apiRequest<RemoteDocument | null>(`${BASE}/${id}/readme`),
  activity<K extends ActivityKind>(
    id: string,
    kind: K,
    page: number,
    state?: ItemState,
  ) {
    const [endpoint, extra] =
      kind === "tags" ? ["releases", { kind: "tags" }] : [kind, {}];
    return apiRequest<RemotePage<ActivityItems[K]>>(
      `${BASE}/${id}/${endpoint}?${toQuery({ page, state, ...extra })}`,
    );
  },
};

import type {
  GitProviderId,
  PipelineStatus,
  RemoteCommit,
  RepositorySnapshot,
  RepositoryVisibility,
} from "@/modules/integrations/domain/git-provider";
import type { Page, PageRequest } from "@/shared/types/page";

export interface Repository {
  id: string;
  externalId: string;
  provider: GitProviderId;
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  defaultBranch: string;
  language: string | null;
  visibility: RepositoryVisibility;
  stars: number;
  forks: number;
  openIssues: number;
  openPullRequests: number | null;
  pipelineStatus: PipelineStatus | null;
  latestCommit: RemoteCommit | null;
  project: { id: string; name: string; slug: string } | null;
  component: { id: string; name: string } | null;
  lastPushAt: Date | null;
  lastSyncAt: Date | null;
}

export interface RepositoryLink {
  projectId: string | null;
  componentId: string | null;
}

export interface RepositoryFilter extends PageRequest {
  q?: string;
  visibility?: RepositoryVisibility;
  language?: string;
  projectId?: string;
}

export interface RepositorySummary {
  total: number;
  openIssues: number;
  openPullRequests: number;
  failingPipelines: Repository[];
  latestCommits: Repository[];
  recentlyPushed: Repository[];
  languages: { name: string; count: number }[];
}

export type SyncTarget = Pick<Repository, "id" | "externalId" | "fullName">;

export interface RepositoryRepository {
  list(filter: RepositoryFilter): Promise<Page<Repository>>;
  listLanguages(): Promise<string[]>;
  listSyncTargets(integrationId: string): Promise<SyncTarget[]>;
  summarize(limit: number): Promise<RepositorySummary>;
  findById(id: string): Promise<Repository | null>;
  /** Throws `conflict` when the repository was already imported. */
  create(
    integrationId: string,
    snapshot: RepositorySnapshot,
    link: RepositoryLink,
  ): Promise<{ id: string }>;
  /** Ignores repositories removed in the meantime. */
  updateSnapshot(id: string, snapshot: RepositorySnapshot): Promise<void>;
  /** Throws `not_found`, or `validation_error` for an unknown project. */
  updateLink(id: string, link: RepositoryLink): Promise<void>;
  delete(id: string): Promise<void>;
}

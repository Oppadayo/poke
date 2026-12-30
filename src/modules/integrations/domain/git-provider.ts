export const gitProviders = ["github"] as const;
export type GitProviderId = (typeof gitProviders)[number];

export const repositoryVisibilities = [
  "public",
  "private",
  "internal",
] as const;
export type RepositoryVisibility = (typeof repositoryVisibilities)[number];

export type PipelineStatus = "success" | "failure" | "running" | "neutral";

/** Dates are ISO strings: most of this data goes straight to the interface. */
export interface RemoteRepository {
  externalId: string;
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  defaultBranch: string;
  language: string | null;
  visibility: RepositoryVisibility;
  stars: number;
  forks: number;
  lastPushAt: string | null;
}

export interface RemoteCommit {
  sha: string;
  message: string;
  author: string | null;
  url: string;
  committedAt: string | null;
}

/** What Poke stores about a repository on import and on every sync. */
export interface RepositorySnapshot extends RemoteRepository {
  openIssues: number;
  /** `null` when the token cannot read pull requests. */
  openPullRequests: number | null;
  latestCommit: RemoteCommit | null;
  /** `null` without runs, or when the token cannot read them. */
  pipelineStatus: PipelineStatus | null;
}

export interface RemoteBranch {
  name: string;
  sha: string;
  isProtected: boolean;
}

export const itemStates = ["open", "closed", "all"] as const;
export type ItemState = (typeof itemStates)[number];

export interface RemoteIssue {
  number: number;
  title: string;
  author: string | null;
  url: string;
  state: "open" | "closed";
  createdAt: string;
}

export interface RemotePullRequest extends Omit<RemoteIssue, "state"> {
  state: "open" | "closed" | "merged" | "draft";
  sourceBranch: string;
  targetBranch: string;
}

export interface RemotePipelineRun {
  id: string;
  name: string;
  title: string;
  branch: string | null;
  status: PipelineStatus;
  url: string;
  createdAt: string;
}

export interface RemoteRelease {
  id: string;
  name: string;
  tag: string;
  url: string;
  isPrerelease: boolean;
  isDraft: boolean;
  publishedAt: string | null;
}

export interface RemoteTag {
  name: string;
  sha: string;
}

export interface RemoteMarkdownFile {
  path: string;
  size: number;
}

export interface RemoteDocument {
  content: string;
  url: string;
  /** Base for relative images; `null` when they are not publicly readable. */
  imageBaseUrl: string | null;
}

export interface RemoteLanguage {
  name: string;
  share: number;
}

export interface RemotePage<T> {
  items: T[];
  page: number;
  hasNext: boolean;
}

/**
 * Read-only access to a Git hosting service. Repositories are addressed by
 * full name (`owner/name`). Failures are `AppError`s with a `provider_*` code.
 */
export interface GitProvider {
  getAccount(): Promise<{ username: string; avatarUrl: string | null }>;
  /** Every repository the credential can read. */
  listRepositories(): Promise<RemoteRepository[]>;
  getSnapshot(fullName: string): Promise<RepositorySnapshot>;
  listLanguages(fullName: string): Promise<RemoteLanguage[]>;
  getReadme(fullName: string): Promise<RemoteDocument | null>;
  /** Markdown files of the default branch. Very large trees come truncated. */
  listMarkdownFiles(
    fullName: string,
  ): Promise<{ items: RemoteMarkdownFile[]; isTruncated: boolean }>;
  getMarkdownFile(fullName: string, path: string): Promise<RemoteDocument>;
  listCommits(
    fullName: string,
    page: number,
  ): Promise<RemotePage<RemoteCommit>>;
  listBranches(
    fullName: string,
    page: number,
  ): Promise<RemotePage<RemoteBranch>>;
  listPullRequests(
    fullName: string,
    page: number,
    state: ItemState,
  ): Promise<RemotePage<RemotePullRequest>>;
  listIssues(
    fullName: string,
    page: number,
    state: ItemState,
  ): Promise<RemotePage<RemoteIssue>>;
  listPipelineRuns(
    fullName: string,
    page: number,
  ): Promise<RemotePage<RemotePipelineRun>>;
  listReleases(
    fullName: string,
    page: number,
  ): Promise<RemotePage<RemoteRelease>>;
  listTags(fullName: string, page: number): Promise<RemotePage<RemoteTag>>;
}

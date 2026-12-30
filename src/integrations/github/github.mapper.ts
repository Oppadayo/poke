import type {
  PipelineStatus,
  RemoteBranch,
  RemoteCommit,
  RemoteDocument,
  RemoteIssue,
  RemoteLanguage,
  RemotePipelineRun,
  RemotePullRequest,
  RemoteRelease,
  RemoteRepository,
} from "@/modules/integrations/domain/git-provider";
import type {
  GitHubBranch,
  GitHubCommit,
  GitHubIssue,
  GitHubPullRequest,
  GitHubRelease,
  GitHubRepository,
  GitHubRun,
} from "./github.types";

export function toRepository(data: GitHubRepository): RemoteRepository {
  return {
    externalId: String(data.id),
    name: data.name,
    fullName: data.full_name,
    description: data.description,
    url: data.html_url,
    defaultBranch: data.default_branch,
    language: data.language,
    visibility:
      data.visibility === "internal"
        ? "internal"
        : data.private
          ? "private"
          : "public",
    stars: data.stargazers_count,
    forks: data.forks_count,
    lastPushAt: data.pushed_at,
  };
}

export function toCommit(data: GitHubCommit): RemoteCommit {
  return {
    sha: data.sha,
    message: data.commit.message.split("\n", 1)[0],
    author: data.author?.login ?? data.commit.author?.name ?? null,
    url: data.html_url,
    committedAt: data.commit.committer?.date ?? null,
  };
}

export const toBranch = (data: GitHubBranch): RemoteBranch => ({
  name: data.name,
  sha: data.commit.sha,
  isProtected: data.protected,
});

export function toPullRequest(data: GitHubPullRequest): RemotePullRequest {
  const isOpen = data.state === "open";
  return {
    number: data.number,
    title: data.title,
    author: data.user?.login ?? null,
    url: data.html_url,
    state: data.merged_at
      ? "merged"
      : !isOpen
        ? "closed"
        : data.draft
          ? "draft"
          : "open",
    createdAt: data.created_at,
    sourceBranch: data.head.ref,
    targetBranch: data.base.ref,
  };
}

export const toIssue = (data: GitHubIssue): RemoteIssue => ({
  number: data.number,
  title: data.title,
  author: data.user?.login ?? null,
  url: data.html_url,
  state: data.state === "open" ? "open" : "closed",
  createdAt: data.created_at,
});

function toPipelineStatus({ status, conclusion }: GitHubRun): PipelineStatus {
  if (status !== "completed") return "running";
  switch (conclusion) {
    case "success":
      return "success";
    case "failure":
    case "timed_out":
    case "startup_failure":
      return "failure";
    default:
      return "neutral";
  }
}

export const toPipelineRun = (data: GitHubRun): RemotePipelineRun => ({
  id: String(data.id),
  name: data.name ?? data.path,
  title: data.display_title,
  branch: data.head_branch,
  status: toPipelineStatus(data),
  url: data.html_url,
  createdAt: data.created_at,
});

/**
 * Combines the latest run of each workflow, so a passing workflow does not
 * hide another one that is failing. Expects runs from newest to oldest.
 */
export function summarizeRuns(runs: GitHubRun[]): PipelineStatus | null {
  const latest = new Map<number, PipelineStatus>();
  for (const run of runs) {
    if (!latest.has(run.workflow_id)) {
      latest.set(run.workflow_id, toPipelineStatus(run));
    }
  }
  const statuses = [...latest.values()];
  const priority = ["failure", "running", "success", "neutral"] as const;
  return priority.find((status) => statuses.includes(status)) ?? null;
}

export const toRelease = (data: GitHubRelease): RemoteRelease => ({
  id: String(data.id),
  name: data.name || data.tag_name,
  tag: data.tag_name,
  url: data.html_url,
  isPrerelease: data.prerelease,
  isDraft: data.draft,
  publishedAt: data.published_at,
});

/** GitHub only sends the content of files up to 1 MB. */
const MARKDOWN_LIMIT = 500_000;

export const isImportableMarkdown = (path: string, size: number) =>
  /\.(md|markdown)$/i.test(path) &&
  !/(^|\/)node_modules\//.test(path) &&
  size <= MARKDOWN_LIMIT;

export function toDocument(data: {
  content: string;
  html_url: string | null;
  download_url: string | null;
}): RemoteDocument {
  const imageUrl = data.download_url;
  return {
    content: Buffer.from(data.content, "base64").toString("utf8"),
    url: data.html_url ?? "",
    // Private files come with a temporary token in the query string.
    imageBaseUrl: imageUrl && !new URL(imageUrl).search ? imageUrl : null,
  };
}

/** GitHub returns bytes per language; the interface shows each share. */
export function toLanguages(bytes: Record<string, number>): RemoteLanguage[] {
  const total = Object.values(bytes).reduce((sum, value) => sum + value, 0);
  return Object.entries(bytes)
    .map(([name, value]) => ({ name, share: total ? value / total : 0 }))
    .sort((a, b) => b.share - a.share);
}

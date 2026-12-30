import { AppError, hasErrorCode } from "@/core/errors/app-error";
import type {
  GitProvider,
  RemotePage,
} from "@/modules/integrations/domain/git-provider";
import { createGitHubClient, type GitHubClientOptions } from "./github.client";
import { hasStatus, translateGitHubError } from "./github.errors";
import {
  summarizeRuns,
  toBranch,
  isImportableMarkdown,
  toCommit,
  toDocument,
  toIssue,
  toLanguages,
  toPipelineRun,
  toPullRequest,
  toRelease,
  toRepository,
} from "./github.mapper";

const PAGE_SIZE = 30;

interface ListResponse<T> {
  data: T;
  headers: { link?: string };
}

const hasNextPage = ({ link }: { link?: string }) =>
  link?.includes('rel="next"') ?? false;

/** With one item per page, the last page number is the total. */
function countItems({ data, headers }: ListResponse<unknown[]>): number {
  const last = headers.link?.match(/[?&]page=(\d+)[^>]*>; rel="last"/)?.[1];
  return last ? Number(last) : data.length;
}

function parseFullName(fullName: string) {
  const [owner, repo] = fullName.split("/");
  return { owner, repo };
}

async function call<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request();
  } catch (error) {
    throw translateGitHubError(error);
  }
}

/** Lets a sync continue when the token lacks one of the optional permissions. */
async function optional<T>(request: () => Promise<T>): Promise<T | null> {
  try {
    return await call(request);
  } catch (error) {
    if (hasErrorCode(error, "provider_forbidden", "provider_not_found")) {
      return null;
    }
    throw error;
  }
}

/** Some lists answer with an error when a feature is off or has no content. */
async function emptyOn<T>(
  statuses: number[],
  request: () => Promise<ListResponse<T[]>>,
): Promise<ListResponse<T[]>> {
  try {
    return await request();
  } catch (error) {
    if (hasStatus(error, ...statuses)) return { data: [], headers: {} };
    throw error;
  }
}

const EMPTY_REPOSITORY = 409;

export function createGitHubProvider(
  options: GitHubClientOptions,
): GitProvider {
  const client = createGitHubClient(options);

  async function listPage<T, R>(
    page: number,
    request: (params: {
      page: number;
      per_page: number;
    }) => Promise<ListResponse<T[]>>,
    toItem: (item: T) => R,
  ): Promise<RemotePage<R>> {
    const { data, headers } = await call(() =>
      request({ page, per_page: PAGE_SIZE }),
    );
    return { items: data.map(toItem), page, hasNext: hasNextPage(headers) };
  }

  return {
    getAccount: () =>
      call(async () => {
        const { data } = await client.users.getAuthenticated();
        return { username: data.login, avatarUrl: data.avatar_url };
      }),

    listRepositories: () =>
      call(async () => {
        const data = await client.paginate(
          client.repos.listForAuthenticatedUser,
          { per_page: 100, sort: "pushed" },
        );
        return data.map(toRepository);
      }),

    async getSnapshot(fullName) {
      const { data } = await call(() =>
        client.repos.get(parseFullName(fullName)),
      );
      const repository = toRepository(data);
      // The answer may come from a renamed repository.
      const target = parseFullName(repository.fullName);
      const [openPullRequests, commits, runs] = await Promise.all([
        optional(async () =>
          countItems(
            await client.pulls.list({ ...target, state: "open", per_page: 1 }),
          ),
        ),
        optional(() =>
          emptyOn([EMPTY_REPOSITORY], () =>
            client.repos.listCommits({ ...target, per_page: 1 }),
          ),
        ),
        optional(() =>
          client.actions.listWorkflowRunsForRepo({
            ...target,
            branch: repository.defaultBranch,
            per_page: PAGE_SIZE,
          }),
        ),
      ]);
      const latestCommit = commits?.data[0];
      return {
        ...repository,
        // GitHub counts pull requests as issues.
        openIssues: Math.max(
          0,
          data.open_issues_count - (openPullRequests ?? 0),
        ),
        openPullRequests,
        latestCommit: latestCommit ? toCommit(latestCommit) : null,
        pipelineStatus: runs && summarizeRuns(runs.data.workflow_runs),
      };
    },

    listLanguages: (fullName) =>
      call(async () => {
        const { data } = await client.repos.listLanguages(
          parseFullName(fullName),
        );
        return toLanguages(data);
      }),

    getReadme: (fullName) =>
      call(async () => {
        try {
          const { data } = await client.repos.getReadme(
            parseFullName(fullName),
          );
          return toDocument(data);
        } catch (error) {
          if (hasStatus(error, 404)) return null;
          throw error;
        }
      }),

    listMarkdownFiles: (fullName) =>
      call(async () => {
        try {
          const { data } = await client.git.getTree({
            ...parseFullName(fullName),
            tree_sha: "HEAD",
            recursive: "true",
          });
          return {
            items: data.tree.flatMap(({ type, path, size = 0 }) =>
              type === "blob" && isImportableMarkdown(path, size)
                ? { path, size }
                : [],
            ),
            isTruncated: data.truncated,
          };
        } catch (error) {
          if (hasStatus(error, EMPTY_REPOSITORY)) {
            return { items: [], isTruncated: false };
          }
          throw error;
        }
      }),

    getMarkdownFile: (fullName, path) =>
      call(async () => {
        const { data } = await client.repos.getContent({
          ...parseFullName(fullName),
          path,
        });
        if (
          Array.isArray(data) ||
          data.type !== "file" ||
          !isImportableMarkdown(data.path, data.size)
        ) {
          throw new AppError("provider_not_found");
        }
        return toDocument(data);
      }),

    listCommits: (fullName, page) =>
      listPage(
        page,
        (params) =>
          emptyOn([EMPTY_REPOSITORY], () =>
            client.repos.listCommits({ ...parseFullName(fullName), ...params }),
          ),
        toCommit,
      ),

    listBranches: (fullName, page) =>
      listPage(
        page,
        (params) =>
          client.repos.listBranches({ ...parseFullName(fullName), ...params }),
        toBranch,
      ),

    listPullRequests: (fullName, page, state) =>
      listPage(
        page,
        (params) =>
          client.pulls.list({ ...parseFullName(fullName), ...params, state }),
        toPullRequest,
      ),

    // The issues endpoint mixes in pull requests, which can fill whole pages.
    listIssues: (fullName, page, state) =>
      listPage(
        page,
        async (params) => {
          const filter = state === "all" ? "" : ` state:${state}`;
          try {
            const { data, headers } = await client.request(
              "GET /search/issues",
              {
                ...params,
                q: `repo:${fullName} is:issue${filter}`,
                sort: "created",
              },
            );
            return { data: data.items, headers };
          } catch (error) {
            // Search rejects repositories whose issues the token cannot read.
            if (hasStatus(error, 422)) throw new AppError("provider_forbidden");
            throw error;
          }
        },
        toIssue,
      ),

    listPipelineRuns: (fullName, page) =>
      listPage(
        page,
        async (params) => {
          const { data, headers } =
            await client.actions.listWorkflowRunsForRepo({
              ...parseFullName(fullName),
              ...params,
            });
          return { data: data.workflow_runs, headers };
        },
        toPipelineRun,
      ),

    listReleases: (fullName, page) =>
      listPage(
        page,
        (params) =>
          client.repos.listReleases({ ...parseFullName(fullName), ...params }),
        toRelease,
      ),

    listTags: (fullName, page) =>
      listPage(
        page,
        (params) =>
          client.repos.listTags({ ...parseFullName(fullName), ...params }),
        ({ name, commit }) => ({ name, sha: commit.sha }),
      ),
  };
}

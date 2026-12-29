import type { RestEndpointMethodTypes } from "@octokit/rest";

type Endpoints = RestEndpointMethodTypes;
type Item<T> = T extends (infer I)[] ? I : never;

export type GitHubRepository =
  | Endpoints["repos"]["get"]["response"]["data"]
  | Item<Endpoints["repos"]["listForAuthenticatedUser"]["response"]["data"]>;
export type GitHubCommit = Item<
  Endpoints["repos"]["listCommits"]["response"]["data"]
>;
export type GitHubBranch = Item<
  Endpoints["repos"]["listBranches"]["response"]["data"]
>;
export type GitHubPullRequest = Item<
  Endpoints["pulls"]["list"]["response"]["data"]
>;
/** Fields used from a search result, which has its own type in Octokit. */
export interface GitHubIssue {
  number: number;
  title: string;
  user: { login: string } | null;
  html_url: string;
  state: string;
  created_at: string;
}
export type GitHubRun = Item<
  Endpoints["actions"]["listWorkflowRunsForRepo"]["response"]["data"]["workflow_runs"]
>;
export type GitHubRelease = Item<
  Endpoints["repos"]["listReleases"]["response"]["data"]
>;

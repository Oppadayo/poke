import { Octokit } from "@octokit/rest";

const TIMEOUT = 10_000;

export interface GitHubClientOptions {
  /** Without a token, only public data is available. */
  token?: string;
  baseUrl: string;
}

const silent = () => {};

export function createGitHubClient({ token, baseUrl }: GitHubClientOptions) {
  return new Octokit({
    auth: token,
    baseUrl: baseUrl.replace(/\/+$/, ""),
    userAgent: "poke",
    log: { debug: silent, info: silent, warn: silent, error: silent },
    request: {
      fetch: (url: string, options: RequestInit) =>
        fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT) }),
    },
  });
}

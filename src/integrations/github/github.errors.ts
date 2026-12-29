import { RequestError } from "@octokit/request-error";
import { AppError } from "@/core/errors/app-error";

function getRetryDate(headers: Record<string, unknown>): Date | undefined {
  const retryAfter = Number(headers["retry-after"]);
  if (retryAfter > 0) return new Date(Date.now() + retryAfter * 1000);
  const reset = Number(headers["x-ratelimit-reset"]);
  return reset > 0 ? new Date(reset * 1000) : undefined;
}

/** GitHub reports rate limits with 429 or with 403, like missing permissions. */
function isRateLimit(status: number, headers: Record<string, unknown>) {
  return (
    status === 429 ||
    (status === 403 &&
      (headers["x-ratelimit-remaining"] === "0" || "retry-after" in headers))
  );
}

/** Drops the original error, whose request details must not reach logs. */
export function translateGitHubError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (!(error instanceof RequestError)) {
    return new AppError("provider_unavailable");
  }
  const { status } = error;
  const headers = error.response?.headers ?? {};
  if (isRateLimit(status, headers)) {
    return new AppError(
      "provider_rate_limited",
      undefined,
      getRetryDate(headers),
    );
  }
  if (status === 401) return new AppError("provider_unauthorized");
  if (status === 403 || status === 451) {
    return new AppError("provider_forbidden");
  }
  if (status === 404) return new AppError("provider_not_found");
  return new AppError("provider_unavailable");
}

export function hasStatus(error: unknown, ...statuses: number[]) {
  return error instanceof RequestError && statuses.includes(error.status);
}

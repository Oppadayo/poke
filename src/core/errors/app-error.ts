export type AppErrorCode =
  | "validation_error"
  | "unsupported_media_type"
  | "not_found"
  | "conflict"
  | "project_has_components"
  | "project_has_documentation"
  | "component_has_environments"
  | "integration_not_configured"
  | "integration_not_connected"
  | "sync_in_progress"
  | "provider_unauthorized"
  | "provider_forbidden"
  | "provider_not_found"
  | "provider_rate_limited"
  | "provider_unavailable";

/** Maps a field name to a stable error code, translated by the interface. */
export type FieldErrors = Record<string, string>;

export class AppError extends Error {
  constructor(
    readonly code: AppErrorCode,
    readonly fields?: FieldErrors,
    /** When the same request can succeed again, for rate limits. */
    readonly retryAt?: Date,
  ) {
    super(code);
    this.name = "AppError";
  }
}

export function hasErrorCode(error: unknown, ...codes: AppErrorCode[]) {
  return error instanceof AppError && codes.includes(error.code);
}

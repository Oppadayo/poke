export type AppErrorCode =
  | "validation_error"
  | "unsupported_media_type"
  | "not_found"
  | "conflict"
  | "project_has_components";

/** Maps a field name to a stable error code, translated by the interface. */
export type FieldErrors = Record<string, string>;

export class AppError extends Error {
  constructor(
    readonly code: AppErrorCode,
    readonly fields?: FieldErrors,
  ) {
    super(code);
    this.name = "AppError";
  }
}

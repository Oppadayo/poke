import type { ZodError, ZodType } from "zod";
import {
  AppError,
  type AppErrorCode,
  type FieldErrors,
} from "@/core/errors/app-error";
import { logError } from "@/core/logging/logger";

const statusByCode: Record<AppErrorCode, number> = {
  validation_error: 400,
  unsupported_media_type: 415,
  not_found: 404,
  conflict: 409,
  project_has_components: 409,
  project_has_documentation: 409,
  component_has_environments: 409,
  integration_not_configured: 409,
  integration_not_connected: 409,
  sync_in_progress: 409,
  provider_unauthorized: 502,
  provider_forbidden: 502,
  provider_not_found: 404,
  provider_rate_limited: 429,
  provider_unavailable: 502,
};

function errorResponse(
  status: number,
  error: { code: string; fields?: FieldErrors; retryAt?: Date },
) {
  return Response.json({ error }, { status });
}

/** Turns thrown errors into the standard `{ error: { code } }` body. */
export async function handleRoute(
  action: () => Promise<Response>,
): Promise<Response> {
  try {
    return await action();
  } catch (error) {
    if (error instanceof AppError) {
      const { code, fields, retryAt } = error;
      return errorResponse(statusByCode[code], { code, fields, retryAt });
    }
    logError("Unhandled API error", error);
    return errorResponse(500, { code: "internal_error" });
  }
}

function toFieldErrors(error: ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    fields[issue.path.join(".") || "body"] ??= issue.message;
  }
  return fields;
}

function parse<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new AppError("validation_error", toFieldErrors(result.error));
  }
  return result.data;
}

export function parseQuery<T>(request: Request, schema: ZodType<T>): T {
  return parse(
    schema,
    Object.fromEntries(new URL(request.url).searchParams.entries()),
  );
}

/**
 * Requires a JSON content type. Browsers then need a CORS preflight, which
 * stops other sites from writing to this unauthenticated local API.
 */
export async function parseBody<T>(
  request: Request,
  schema: ZodType<T>,
): Promise<T> {
  const mediaType = request.headers.get("content-type")?.split(";")[0];
  if (mediaType?.trim().toLowerCase() !== "application/json") {
    throw new AppError("unsupported_media_type");
  }
  const body: unknown = await request.json().catch(() => {
    throw new AppError("validation_error", { body: "invalid" });
  });
  return parse(schema, body);
}

import type { ZodError, ZodType } from "zod";
import {
  AppError,
  type AppErrorCode,
  type FieldErrors,
} from "@/core/errors/app-error";

const statusByCode: Record<AppErrorCode, number> = {
  validation_error: 400,
  unsupported_media_type: 415,
  not_found: 404,
  conflict: 409,
  project_has_components: 409,
};

function errorResponse(status: number, code: string, fields?: FieldErrors) {
  return Response.json({ error: { code, fields } }, { status });
}

/** Turns thrown errors into the standard `{ error: { code, fields } }` body. */
export async function handleRoute(
  action: () => Promise<Response>,
): Promise<Response> {
  try {
    return await action();
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(statusByCode[error.code], error.code, error.fields);
    }
    console.error("Unhandled API error", error);
    return errorResponse(500, "internal_error");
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

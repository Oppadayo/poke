import { messages } from "@/shared/i18n";

export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(code);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  { method = "GET", body }: { method?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError("network_error");
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new ApiError(
      payload?.error?.code ?? "internal_error",
      payload?.error?.fields,
    );
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export function getErrorMessage(error: unknown): string {
  const code = error instanceof ApiError ? error.code : "";
  return messages.errors.codes[code] ?? messages.errors.generic;
}

export function getFieldErrorMessage(code: string): string {
  return messages.errors.fields[code] ?? messages.errors.invalidField;
}

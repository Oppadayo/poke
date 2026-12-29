import { messages } from "@/shared/i18n";

const timeFormat = new Intl.DateTimeFormat("pt-BR", { timeStyle: "short" });

export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly fields: Record<string, string> = {},
    readonly retryAt?: string,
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
      payload?.error?.retryAt,
    );
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

/** Only failures without a definite answer are worth an automatic retry. */
export function isTransientError(error: unknown): boolean {
  return (
    !(error instanceof ApiError) ||
    ["network_error", "internal_error"].includes(error.code)
  );
}

export function toQuery(params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) query.set(key, String(value));
  }
  return query;
}

export function getErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return messages.errors.generic;
  if (error.code === "provider_rate_limited" && error.retryAt) {
    return messages.errors.rateLimitedUntil(
      timeFormat.format(new Date(error.retryAt)),
    );
  }
  return messages.errors.codes[error.code] ?? messages.errors.generic;
}

export function getFieldErrorMessage(code: string): string {
  return messages.errors.fields[code] ?? messages.errors.invalidField;
}

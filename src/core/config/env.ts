import { z } from "zod";

/** The token travels in every request, so plain HTTP is only for local tests. */
function isSafeApiUrl(value: string) {
  if (!URL.canParse(value)) return false;
  const { protocol, hostname } = new URL(value);
  return (
    protocol === "https:" ||
    (protocol === "http:" && ["localhost", "127.0.0.1"].includes(hostname))
  );
}

/** Accepts `host`, for any port, or `host:port`. */
const allowedHostSchema = z
  .string()
  .regex(/^([\w.-]+|\[[\da-f:]+\])(:\d+)?$/, "must be a list of hosts");

const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .startsWith("file:", "must be a SQLite URL starting with file:")
    .default("file:./prisma/dev.db"),
  GITHUB_TOKEN: z
    .string()
    .trim()
    .optional()
    .transform((token) => token || undefined),
  GITHUB_API_URL: z
    .string()
    .refine(isSafeApiUrl, "must be an HTTPS URL")
    .default("https://api.github.com"),
  HEALTH_CHECK_ALLOWED_HOSTS: z
    .string()
    .default("")
    .transform((list) =>
      list
        .toLowerCase()
        .split(",")
        .map((host) => host.trim())
        .filter(Boolean),
    )
    .pipe(z.array(allowedHostSchema)),
});

export type Env = z.infer<typeof envSchema>;

/** Error messages name the variable but never include its value. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".")} ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return result.data;
}

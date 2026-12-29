import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .startsWith("file:", "must be a SQLite URL starting with file:")
    .default("file:./prisma/dev.db"),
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

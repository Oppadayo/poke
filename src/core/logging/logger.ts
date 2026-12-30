import { inspect } from "node:util";

/** Server log entry. The GitHub token never reaches the output. */
export function logError(message: string, error: unknown) {
  const token = process.env.GITHUB_TOKEN?.trim();
  const entry = `${new Date().toISOString()} ${message}: ${inspect(error)}`;
  console.error(token ? entry.replaceAll(token, "[redacted]") : entry);
}

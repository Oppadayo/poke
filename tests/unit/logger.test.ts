import { afterEach, expect, it, vi } from "vitest";
import { logError } from "@/core/logging/logger";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it("removes the GitHub token from the log", () => {
  vi.stubEnv("GITHUB_TOKEN", "secret-token");
  const output = vi.spyOn(console, "error").mockImplementation(() => {});

  logError(
    "Request failed",
    Object.assign(new Error("bad"), {
      request: { headers: { authorization: "token secret-token" } },
    }),
  );

  const entry = String(output.mock.calls[0][0]);
  expect(entry).toContain("Request failed");
  expect(entry).toContain("[redacted]");
  expect(entry).not.toContain("secret-token");
});

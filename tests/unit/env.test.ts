import { describe, expect, it } from "vitest";
import { parseEnv } from "@/core/config/env";

describe("parseEnv", () => {
  it("falls back to the local database when DATABASE_URL is absent", () => {
    expect(parseEnv({}).DATABASE_URL).toBe("file:./prisma/dev.db");
  });

  it("keeps a valid SQLite URL", () => {
    expect(parseEnv({ DATABASE_URL: "file:./x.db" }).DATABASE_URL).toBe(
      "file:./x.db",
    );
  });

  it("names the invalid variable without echoing its value", () => {
    const parse = () =>
      parseEnv({ DATABASE_URL: "postgres://user:secret@host/db" });
    expect(parse).toThrow(/DATABASE_URL/);
    expect(parse).not.toThrow(/secret/);
  });

  it("treats an empty GitHub token as missing", () => {
    expect(parseEnv({ GITHUB_TOKEN: " " }).GITHUB_TOKEN).toBeUndefined();
  });

  it("only sends the token over HTTPS or to this machine", () => {
    const parse = (GITHUB_API_URL: string) => () =>
      parseEnv({ GITHUB_API_URL });
    expect(parse("http://github.example")).toThrow(/GITHUB_API_URL/);
    expect(parse("https://github.example/api/v3")).not.toThrow();
    expect(parse("http://localhost:4000")).not.toThrow();
  });
});

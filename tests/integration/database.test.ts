import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { createPrismaClient, pingDatabase } from "@/core/database/client";

let directory: string;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "poke-"));
});

afterEach(() => rmSync(directory, { recursive: true, force: true }));

it("connects to a real SQLite file", async () => {
  const file = join(directory, "test.db");
  const client = createPrismaClient(`file:${file}`);
  try {
    await expect(pingDatabase(client)).resolves.toBeUndefined();
    expect(existsSync(file)).toBe(true);
  } finally {
    await client.$disconnect();
  }
});

it("rejects when the database cannot be opened", async () => {
  const client = createPrismaClient(
    `file:${join(directory, "missing", "test.db")}`,
  );
  await expect(pingDatabase(client)).rejects.toThrow();
});

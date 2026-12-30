import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import {
  backupDatabase,
  restoreDatabase,
  toDatabaseFile,
} from "@/core/database/backup";
import { createPrismaClient } from "@/core/database/client";
import { createTestDatabase } from "./test-database";

let database: ReturnType<typeof createTestDatabase>;
let prisma: ReturnType<typeof createPrismaClient>;
let directory: string;
let file: string;

const addProject = (slug: string) =>
  prisma.project.create({ data: { name: slug, slug, status: "active" } });
const listProjects = async () =>
  (await prisma.project.findMany({ orderBy: { slug: "asc" } })).map(
    ({ slug }) => slug,
  );

beforeEach(async () => {
  database = createTestDatabase();
  prisma = createPrismaClient(database.url);
  // Created by the Prisma CLI in real databases.
  await prisma.$executeRaw`CREATE TABLE _prisma_migrations (id TEXT)`;
  directory = mkdtempSync(join(tmpdir(), "poke-backups-"));
  file = toDatabaseFile(database.url);
});

afterEach(async () => {
  await prisma.$disconnect();
  database.remove();
  rmSync(directory, { recursive: true, force: true });
});

it("restores the data of a backup while the database is open", async () => {
  await addProject("before");
  const backupFile = await backupDatabase(file, directory);
  await addProject("after");

  const { previous } = await restoreDatabase(backupFile, file, directory);
  expect(await listProjects()).toEqual(["before"]);

  // The replaced data can be recovered from the automatic copy.
  await restoreDatabase(previous!, file, directory);
  expect(await listProjects()).toEqual(["after", "before"]);
});

it("restores into a database that does not exist yet", async () => {
  await addProject("saved");
  const backupFile = await backupDatabase(file, directory);
  const target = join(directory, "new.db");

  const { previous } = await restoreDatabase(backupFile, target, directory);
  expect(previous).toBeUndefined();

  const restored = createPrismaClient(`file:${target}`);
  expect(await restored.project.count()).toBe(1);
  await restored.$disconnect();
});

it("rejects a file that is not a Poke database and keeps the data", async () => {
  await addProject("kept");
  const invalid = join(directory, "invalid.db");
  writeFileSync(invalid, "not a database");

  await expect(restoreDatabase(invalid, file, directory)).rejects.toThrow(
    "Not a valid Poke database",
  );
  expect(await listProjects()).toEqual(["kept"]);
  expect(readdirSync(directory)).toEqual(["invalid.db"]);
});

it("does not create an empty database when the source is missing", async () => {
  const missing = join(directory, "missing.db");
  await expect(backupDatabase(missing, directory)).rejects.toThrow(
    "File not found",
  );
  expect(readdirSync(directory)).toEqual([]);
});

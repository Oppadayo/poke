import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { backup, DatabaseSync } from "node:sqlite";

/** SQLite URLs are relative to the working directory, as in the adapter. */
export const toDatabaseFile = (url: string) => url.replace(/^file:/, "");

function assertPokeDatabase(file: string) {
  if (!existsSync(file)) throw new Error(`File not found: ${file}`);
  const database = new DatabaseSync(file, { readOnly: true });
  try {
    const check = database.prepare("PRAGMA integrity_check").get();
    const tables = database
      .prepare(
        "SELECT name FROM sqlite_master WHERE name IN ('_prisma_migrations', 'Project')",
      )
      .all();
    if (check?.integrity_check !== "ok" || tables.length !== 2) {
      throw new Error("missing tables or damaged pages");
    }
  } catch (cause) {
    throw new Error(`Not a valid Poke database: ${file}`, { cause });
  } finally {
    database.close();
  }
}

/** The SQLite backup API copies a consistent state even while Poke runs. */
async function copyDatabase(from: string, to: string) {
  const source = new DatabaseSync(from, { readOnly: true });
  try {
    await backup(source, to);
  } finally {
    source.close();
  }
}

/** Creates a verified copy and returns its path. */
export async function backupDatabase(file: string, directory: string) {
  assertPokeDatabase(file);
  mkdirSync(directory, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const target = join(directory, `poke-${timestamp}.db`);
  try {
    await copyDatabase(file, target);
    assertPokeDatabase(target);
  } catch (error) {
    rmSync(target, { force: true });
    throw error;
  }
  return target;
}

/** Replaces the data with a backup, after saving a copy of the current data. */
export async function restoreDatabase(
  backupFile: string,
  file: string,
  directory: string,
) {
  assertPokeDatabase(backupFile);
  const previous = existsSync(file)
    ? await backupDatabase(file, directory)
    : undefined;
  await copyDatabase(backupFile, file);
  assertPokeDatabase(file);
  return { previous };
}

import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

/** Creates a temporary database with every committed migration applied. */
export function createTestDatabase() {
  const directory = mkdtempSync(join(tmpdir(), "poke-"));
  const file = join(directory, "test.db");
  const database = new DatabaseSync(file);
  for (const entry of readdirSync("prisma/migrations", { withFileTypes: true })
    .filter((item) => item.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name))) {
    database.exec(
      readFileSync(
        join("prisma/migrations", entry.name, "migration.sql"),
        "utf8",
      ),
    );
  }
  database.close();
  return {
    url: `file:${file}`,
    remove: () => rmSync(directory, { recursive: true, force: true }),
  };
}

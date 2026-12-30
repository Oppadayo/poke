import "dotenv/config";
import { parseEnv } from "@/core/config/env";
import { restoreDatabase, toDatabaseFile } from "@/core/database/backup";

async function main() {
  const backupFile = process.argv[2];
  if (!backupFile) throw new Error("Usage: npm run db:restore -- <file>");

  const { DATABASE_URL } = parseEnv(process.env);
  const { previous } = await restoreDatabase(
    backupFile,
    toDatabaseFile(DATABASE_URL),
    "backups",
  );
  if (previous) console.log(`Previous data saved: ${previous}`);
  console.log(`Restored: ${backupFile}`);
  console.log("Run `npm run db:deploy` to apply newer migrations.");
}

main().catch((error: Error) => {
  console.error(`Restore failed. ${error.message}`);
  process.exitCode = 1;
});

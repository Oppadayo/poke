import "dotenv/config";
import { parseEnv } from "@/core/config/env";
import { backupDatabase, toDatabaseFile } from "@/core/database/backup";

const { DATABASE_URL } = parseEnv(process.env);

backupDatabase(toDatabaseFile(DATABASE_URL), "backups").then(
  (file) => console.log(`Backup created: ${file}`),
  (error: Error) => {
    console.error(`Backup failed. ${error.message}`);
    process.exitCode = 1;
  },
);

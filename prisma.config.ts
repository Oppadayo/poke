import "dotenv/config";
import { defineConfig } from "prisma/config";
import { parseEnv } from "./src/core/config/env";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: parseEnv(process.env).DATABASE_URL },
});

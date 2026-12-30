// Starts the production build on a clean database owned by the E2E tests,
// connected to a simulated GitHub. Also starts a service for health checks.
import { spawn, spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { createServer } from "node:http";
import { createFakeGitHub } from "../support/fake-github.mjs";

const port = process.argv[2];
const SERVICE_PORT = 3101;
createServer((request, response) => {
  response.writeHead(request.url === "/down" ? 503 : 200).end();
}).listen(SERVICE_PORT, "localhost");

const env = {
  ...process.env,
  DATABASE_URL: "file:./prisma/e2e.db",
  HEALTH_CHECK_ALLOWED_HOSTS: `localhost:${SERVICE_PORT}`,
  GITHUB_TOKEN: "test-token",
  GITHUB_API_URL: await createFakeGitHub().listen(),
};
for (const suffix of ["", "-journal", "-wal", "-shm"]) {
  rmSync(`prisma/e2e.db${suffix}`, { force: true });
}

const run = (script, args) => [
  process.execPath,
  [script, ...args],
  { stdio: "inherit", env },
];
const migration = spawnSync(
  ...run("node_modules/prisma/build/index.js", ["migrate", "deploy"]),
);
if (migration.status !== 0) process.exit(migration.status ?? 1);

spawn(
  ...run("node_modules/next/dist/bin/next", [
    "start",
    "-H",
    "localhost",
    "-p",
    port,
  ]),
).on("exit", (code) => process.exit(code ?? 0));

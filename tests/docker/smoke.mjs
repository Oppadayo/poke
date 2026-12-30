// Checks the Compose delivery on its own project, volume and port, and removes
// them at the end: persistence, backup, restore and image contents.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";

const env = {
  ...process.env,
  COMPOSE_PROJECT_NAME: "poke-smoke",
  POKE_PORT: "3200",
  GITHUB_TOKEN: "smoke-token",
};
const url = "http://localhost:3200";
// Kept connections would break when the container is replaced.
const headers = { Connection: "close", "Content-Type": "application/json" };

function compose(...args) {
  const { status, stdout, stderr } = spawnSync("docker", ["compose", ...args], {
    env,
    encoding: "utf8",
  });
  assert.equal(status, 0, `docker compose ${args.join(" ")}\n${stderr}`);
  return stdout;
}
const inApp = (command) => compose("exec", "-T", "app", "sh", "-c", command);

const addProject = async (name) => {
  const response = await fetch(`${url}/api/projects`, {
    method: "POST",
    headers,
    body: JSON.stringify({ name, status: "active", description: null }),
  });
  assert.equal(response.status, 201, await response.text());
};
const listProjects = async () => {
  const response = await fetch(`${url}/api/projects`, { headers });
  assert.equal(response.status, 200);
  return (await response.json()).items.map(({ name }) => name);
};

const backups = [];
function runTool(script, ...args) {
  const output = compose(
    "run",
    "--rm",
    "-T",
    "tools",
    "npm",
    "run",
    script,
    ...args,
  );
  const file = output.match(
    /(?:Backup created|Previous data saved): (\S+)/,
  )?.[1];
  assert.ok(file, output);
  backups.push(file);
  return file;
}

try {
  compose("up", "-d", "--build", "--wait", "app");
  assert.equal((await fetch(`${url}/overview`, { headers })).status, 200);
  assert.match(compose("port", "app", "3000"), /^127\.0\.0\.1:3200/);

  await addProject("Primeiro");
  compose("up", "-d", "--force-recreate", "--wait", "app");
  assert.deepEqual(await listProjects(), ["Primeiro"]);

  const file = runTool("db:backup");
  await addProject("Segundo");
  compose("stop", "app");
  runTool("db:restore", "--", file);
  compose("up", "-d", "--wait", "app");
  assert.deepEqual(await listProjects(), ["Primeiro"]);

  assert.notEqual(inApp("id -u").trim(), "0");
  const leftovers = inApp(
    "find / -xdev \\( -name '.env*' -o -name '*.db' -o -path '*/node_modules/prisma' -o -path '*/node_modules/mysql2' \\) -not -path '/proc/*' 2>/dev/null; true",
  );
  assert.equal(leftovers.trim(), "", "unexpected files in the image");
  assert.ok(!compose("logs", "app").includes("smoke-token"));
  console.log("Docker delivery verified.");
} finally {
  compose("down", "-v");
  for (const file of backups) rmSync(file, { force: true });
}

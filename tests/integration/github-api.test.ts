import { inspect } from "node:util";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import * as connectRoute from "@/app/api/integrations/github/connect/route";
import * as disconnectRoute from "@/app/api/integrations/github/disconnect/route";
import * as availableRoute from "@/app/api/integrations/github/repositories/route";
import * as statusRoute from "@/app/api/integrations/github/status/route";
import * as syncRoute from "@/app/api/integrations/github/sync/route";
import * as actionsRoute from "@/app/api/repositories/[id]/actions/route";
import * as branchesRoute from "@/app/api/repositories/[id]/branches/route";
import * as commitsRoute from "@/app/api/repositories/[id]/commits/route";
import * as issuesRoute from "@/app/api/repositories/[id]/issues/route";
import * as languagesRoute from "@/app/api/repositories/[id]/languages/route";
import * as pullRequestsRoute from "@/app/api/repositories/[id]/pull-requests/route";
import * as readmeRoute from "@/app/api/repositories/[id]/readme/route";
import * as releasesRoute from "@/app/api/repositories/[id]/releases/route";
import * as repositoryRoute from "@/app/api/repositories/[id]/route";
import * as importRoute from "@/app/api/repositories/import/route";
import * as repositoriesRoute from "@/app/api/repositories/route";
import { getPrismaClient } from "@/core/database/client";
import { getCatalog } from "@/modules/catalog/infrastructure/catalog";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";
import { createFakeGitHub } from "../support/fake-github.mjs";
import { createTestDatabase } from "./test-database";

// There is no Next.js request scope outside the server.
vi.mock("next/server", () => ({ connection: async () => {} }));

const github = createFakeGitHub();
let database: ReturnType<typeof createTestDatabase>;
let githubUrl: string;

beforeAll(async () => {
  database = createTestDatabase();
  vi.stubEnv("DATABASE_URL", database.url);
  githubUrl = await github.listen();
  vi.stubEnv("GITHUB_API_URL", githubUrl);
});

afterAll(async () => {
  await getPrismaClient().$disconnect();
  await github.close();
  vi.unstubAllEnvs();
  database.remove();
});

beforeEach(async () => {
  vi.stubEnv("GITHUB_TOKEN", "test-token");
  github.reset();
  const prisma = getPrismaClient();
  await prisma.repository.deleteMany();
  await prisma.integration.deleteMany();
  await prisma.component.deleteMany();
  await prisma.project.deleteMany();
});

afterEach(() => vi.restoreAllMocks());

function request(method: string, body?: unknown, query = "") {
  return new Request(`http://localhost/api${query}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

type Route = {
  GET: (
    request: Request,
    context: { params: Promise<{ id: string }> },
  ) => Promise<Response>;
};

const withId = (id: string) => ({ params: Promise.resolve({ id }) });

async function read(response: Response, status = 200) {
  const text = await response.text();
  expect(response.status, text).toBe(status);
  expect(text).not.toContain("test-token");
  return text ? JSON.parse(text) : undefined;
}

const connect = () => connectRoute.POST(request("POST", {}));
const sync = () => syncRoute.POST(request("POST", {}));
const getStatus = async () => read(await statusRoute.GET());
const list = async (query = "") =>
  read(await repositoriesRoute.GET(request("GET", undefined, query)));

async function importRepositories(names: string[], destination?: object) {
  const fullNames = names.map((name) => `octo/${name}`);
  const response = await importRoute.POST(
    request("POST", { fullNames, destination }),
  );
  return (await read(response)).results;
}

async function importOne(name: string) {
  expect(await importRepositories([name])).toEqual([
    { fullName: `octo/${name}`, status: "imported" },
  ]);
  const { items } = await list(`?q=octo/${name}`);
  return items[0];
}

const createProject = (name: string) =>
  getCatalog().projects.create({ name, description: null, status: "active" });

describe("connection", () => {
  it("connects, reports the account and disconnects", async () => {
    expect(await getStatus()).toEqual({
      isConfigured: true,
      integration: null,
      syncs: [],
    });
    const connected = await read(await connect());
    expect(connected.integration).toMatchObject({
      username: "octo",
      status: "connected",
    });

    await importOne("web");
    await read(await disconnectRoute.DELETE(), 204);
    expect((await getStatus()).integration.status).toBe("disconnected");
    expect((await list()).total).toBe(1);
    const blocked = await read(await sync(), 409);
    expect(blocked.error.code).toBe("integration_not_connected");

    await read(await connect());
    expect(await getPrismaClient().integration.count()).toBe(1);
  });

  it("explains a missing token", async () => {
    vi.stubEnv("GITHUB_TOKEN", "");
    expect((await getStatus()).isConfigured).toBe(false);
    const { error } = await read(await connect(), 409);
    expect(error.code).toBe("integration_not_configured");
  });

  it("remembers that the token was rejected until it is replaced", async () => {
    await read(await connect());
    vi.stubEnv("GITHUB_TOKEN", "expired-token");
    const { error } = await read(await availableRoute.GET(), 502);
    expect(error.code).toBe("provider_unauthorized");
    expect((await getStatus()).integration.status).toBe("unauthorized");

    const before = github.state.requests.length;
    await read(await availableRoute.GET(), 502);
    expect(github.state.requests).toHaveLength(before);

    vi.stubEnv("GITHUB_TOKEN", "test-token");
    expect((await read(await connect())).integration.status).toBe("connected");
  });

  it("reports when a rate limit ends", async () => {
    vi.stubEnv("GITHUB_TOKEN", "limited-token");
    const { error } = await read(await connect(), 429);
    expect(error).toEqual({
      code: "provider_rate_limited",
      retryAt: new Date(1_900_000_000_000).toISOString(),
    });
  });

  it("reports an unreachable GitHub without logging the token", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("GITHUB_API_URL", "http://127.0.0.1:1");
    try {
      const { error } = await read(await connect(), 502);
      expect(error.code).toBe("provider_unavailable");
      expect(inspect(log.mock.calls, { depth: 9 })).not.toContain("test-token");
    } finally {
      vi.stubEnv("GITHUB_API_URL", githubUrl);
    }
  });

  it("only accepts JSON writes, which other sites cannot send", async () => {
    const response = await connectRoute.POST(
      new Request("http://localhost/api", { method: "POST", body: "{}" }),
    );
    await read(response, 415);
  });
});

describe("import", () => {
  beforeEach(async () => {
    await read(await connect());
  });

  it("marks imported repositories and never duplicates them", async () => {
    expect(await importRepositories(["web", "missing"])).toEqual([
      { fullName: "octo/web", status: "imported" },
      {
        fullName: "octo/missing",
        status: "failed",
        errorCode: "provider_not_found",
      },
    ]);
    expect(await importRepositories(["web"])).toEqual([
      { fullName: "octo/web", status: "already_imported" },
    ]);
    expect((await list()).total).toBe(1);

    const { items } = await read(await availableRoute.GET());
    expect(
      items.map((item: { name: string; isImported: boolean }) => [
        item.name,
        item.isImported,
      ]),
    ).toEqual([
      ["web", true],
      ["api", false],
      ["empty", false],
      ["restricted", false],
    ]);
  });

  it("stores issues, pull requests, commit and pipeline separately", async () => {
    expect(await importOne("web")).toMatchObject({
      openIssues: 1,
      openPullRequests: 2,
      pipelineStatus: "failure",
      defaultBranch: "main",
      latestCommit: { message: "Commit 0 of web", author: "octo" },
    });
    expect(await importOne("empty")).toMatchObject({
      openPullRequests: 0,
      pipelineStatus: null,
      latestCommit: null,
    });
    expect(await importOne("restricted")).toMatchObject({
      openPullRequests: null,
      pipelineStatus: null,
    });
  });

  it("creates projects and keeps the repository when the slug is taken", async () => {
    await createProject("API");
    expect(
      await importRepositories(["web", "api"], { type: "new_projects" }),
    ).toEqual([
      { fullName: "octo/web", status: "imported" },
      {
        fullName: "octo/api",
        status: "imported",
        errorCode: "project_slug",
      },
    ]);
    const { items } = await list();
    const projects = Object.fromEntries(
      items.map((item: { name: string; project: { slug: string } | null }) => [
        item.name,
        item.project?.slug,
      ]),
    );
    expect(projects).toEqual({ web: "web", api: undefined });
  });

  it("links to an existing project and rejects an unknown one", async () => {
    const project = await createProject("Janus");
    await importRepositories(["web"], {
      type: "project",
      projectId: project.id,
    });
    expect((await list(`?projectId=${project.id}`)).total).toBe(1);

    const response = await importRoute.POST(
      request("POST", {
        fullNames: ["octo/api"],
        destination: { type: "project", projectId: "missing" },
      }),
    );
    const { error } = await read(response, 400);
    expect(error.fields).toEqual({ projectId: "not_found" });
  });

  it.each([[[]], [["octo"]], [["octo/.."]], [["a/b/c"]]])(
    "rejects the names %j",
    async (fullNames) => {
      const response = await importRoute.POST(request("POST", { fullNames }));
      await read(response, 400);
    },
  );
});

describe("imported repositories", () => {
  beforeEach(async () => {
    await read(await connect());
  });

  it("filters by text, visibility and language", async () => {
    await importRepositories(["web", "api", "empty"]);
    const names = async (query: string) =>
      (await list(query)).items.map((item: { name: string }) => item.name);
    expect(await names("?q=octo/we")).toEqual(["web"]);
    expect(await names("?visibility=private")).toEqual(["api"]);
    expect(await names("?language=TypeScript")).toEqual(["web"]);
    expect((await list("?pageSize=1&page=9")).page).toBe(3);
    expect((await list()).languages).toEqual(["Go", "TypeScript"]);
  });

  it("links a project and only its own components", async () => {
    const [janus, other] = [
      await createProject("Janus"),
      await createProject("Other"),
    ];
    const component = await getCatalog().components.create({
      projectId: janus.id,
      name: "Web",
      description: null,
      type: "web",
      lifecycle: "production",
    });
    const { id } = await importOne("web");
    const patch = (body: object) =>
      repositoryRoute.PATCH(request("PATCH", body), withId(id));

    const link = { projectId: janus.id, componentId: component.id };
    expect(await read(await patch(link))).toMatchObject({
      project: { name: "Janus" },
      component: { name: "Web" },
    });
    await read(await patch({ ...link, projectId: other.id }), 400);
    await read(
      await patch({ projectId: null, componentId: component.id }),
      400,
    );

    await getCatalog().components.delete(component.id);
    await getCatalog().projects.delete(janus.id);
    const kept = await read(
      await repositoryRoute.GET(request("GET"), withId(id)),
    );
    expect(kept).toMatchObject({ project: null, component: null });
  });

  it("removes a repository from Poke only", async () => {
    const { id } = await importOne("web");
    const remove = () => repositoryRoute.DELETE(request("DELETE"), withId(id));
    await read(await remove(), 204);
    await read(await remove(), 404);
    expect(github.state.requests.every((r) => r.startsWith("GET "))).toBe(true);
  });

  it("reads development data", async () => {
    const { id } = await importOne("web");
    const get = async ({ GET }: Route, query = "") =>
      read(await GET(request("GET", undefined, query), withId(id)));

    const commits = await get(commitsRoute);
    expect(commits.items).toHaveLength(30);
    expect(commits.hasNext).toBe(true);
    expect(await get(commitsRoute, "?page=2")).toMatchObject({
      page: 2,
      hasNext: false,
    });
    expect((await get(branchesRoute)).items[0]).toMatchObject({
      name: "main",
      isProtected: true,
    });
    const states = async (query = "") =>
      (await get(pullRequestsRoute, query)).items.map(
        (item: { state: string }) => item.state,
      );
    expect(await states()).toEqual(["open", "draft"]);
    expect(await states("?state=closed")).toEqual(["merged"]);
    const issues = await get(issuesRoute);
    expect(issues.items.map((i: { number: number }) => i.number)).toEqual([20]);
    const runs = await get(actionsRoute);
    expect(runs.items.map((r: { status: string }) => r.status)).toEqual([
      "success",
      "failure",
      "failure",
    ]);
    expect((await get(releasesRoute)).items[0].name).toBe("First release");
    expect((await get(releasesRoute, "?kind=tags")).items[0].name).toBe(
      "v1.0.0",
    );
    expect(await get(languagesRoute)).toEqual([
      { name: "TypeScript", share: 0.75 },
      { name: "CSS", share: 0.25 },
    ]);
    expect((await get(readmeRoute)).imageBaseUrl).toContain("raw.github");
  });

  it("handles empty repositories and hides temporary file tokens", async () => {
    const empty = await importOne("empty");
    const get = (GET: Route["GET"], id: string) =>
      GET(request("GET"), withId(id)).then((response) => read(response));
    expect((await get(commitsRoute.GET, empty.id)).items).toEqual([]);
    expect((await get(issuesRoute.GET, empty.id)).items).toEqual([]);
    expect(await get(readmeRoute.GET, empty.id)).toBeNull();

    const restricted = await importOne("restricted");
    const denied = await issuesRoute.GET(request("GET"), withId(restricted.id));
    expect((await read(denied, 502)).error.code).toBe("provider_forbidden");

    const secret = await importOne("api");
    expect((await get(readmeRoute.GET, secret.id)).imageBaseUrl).toBeNull();
  });
});

describe("sync", () => {
  beforeEach(async () => {
    await read(await connect());
  });

  it("updates without duplicating and keeps catalog links", async () => {
    const project = await createProject("Janus");
    await importRepositories(["web"], {
      type: "project",
      projectId: project.id,
    });
    Object.assign(github.state.repositories[0], { stargazers_count: 99 });

    for (let run = 0; run < 2; run++) {
      expect(await read(await sync())).toMatchObject({
        status: "success",
        recordsProcessed: 1,
      });
    }
    const { items, total } = await list();
    expect(total).toBe(1);
    expect(items[0]).toMatchObject({ stars: 99, project: { name: "Janus" } });
    const status = await getStatus();
    expect(status.syncs).toHaveLength(2);
    expect(status.integration.lastSyncAt).not.toBeNull();
  });

  it("reports repositories that failed and updates the others", async () => {
    await importRepositories(["web", "api", "empty"]);
    const [web, api] = github.state.repositories;
    github.state.repositories = [web, { ...api, id: 999 }];
    expect(await read(await sync())).toMatchObject({
      status: "partial",
      recordsProcessed: 1,
      errorMessage: "octo/api, octo/empty",
    });
    expect((await list()).total).toBe(3);
  });

  it("records a rate limit in the history", async () => {
    await importRepositories(["web"]);
    vi.stubEnv("GITHUB_TOKEN", "limited-token");
    await read(await sync(), 429);
    expect((await getStatus()).syncs[0]).toMatchObject({
      status: "failed",
      errorMessage: "provider_rate_limited",
    });
  });

  it("runs one sync at a time and recovers from an interrupted one", async () => {
    const prisma = getPrismaClient();
    const { id: integrationId } = await prisma.integration.findFirstOrThrow();
    const running = await prisma.syncHistory.create({
      data: { integrationId, status: "running" },
    });
    expect((await read(await sync(), 409)).error.code).toBe("sync_in_progress");

    await prisma.syncHistory.update({
      where: { id: running.id },
      data: { startedAt: new Date(Date.now() - 3_600_000) },
    });
    expect((await read(await sync())).status).toBe("success");
    expect((await getStatus()).syncs[1].errorMessage).toBe("interrupted");
  });
});

it("summarizes imported repositories for the overview", async () => {
  await read(await connect());
  await importRepositories(["web", "api", "empty"]);
  const summary = await getRepositories().summarize();
  expect(summary).toMatchObject({
    total: 3,
    openIssues: 2,
    openPullRequests: 4,
    languages: [
      { name: "Go", count: 1 },
      { name: "TypeScript", count: 1 },
    ],
  });
  expect(summary.failingPipelines.map(({ name }) => name)).toEqual(["web"]);
  expect(summary.latestCommits).toHaveLength(2);
});

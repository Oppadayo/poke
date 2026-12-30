import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import * as documentRefreshRoute from "@/app/api/documentation/[id]/refresh/route";
import * as documentRoute from "@/app/api/documentation/[id]/route";
import * as filesRoute from "@/app/api/documentation/files/route";
import * as importRoute from "@/app/api/documentation/import/route";
import * as refreshRoute from "@/app/api/documentation/refresh/route";
import * as documentationRoute from "@/app/api/documentation/route";
import * as projectRoute from "@/app/api/projects/[id]/route";
import * as searchRoute from "@/app/api/search/route";
import { getPrismaClient } from "@/core/database/client";
import { getCatalog } from "@/modules/catalog/infrastructure/catalog";
import { getEnvironments } from "@/modules/environments/infrastructure/environments";
import { getIntegrations } from "@/modules/integrations/infrastructure/integrations";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";
import { createFakeGitHub } from "../support/fake-github.mjs";
import { createTestDatabase } from "./test-database";

const github = createFakeGitHub();
let database: ReturnType<typeof createTestDatabase>;
let projectId: string;
let componentId: string;

beforeAll(async () => {
  database = createTestDatabase();
  vi.stubEnv("DATABASE_URL", database.url);
  vi.stubEnv("GITHUB_API_URL", await github.listen());
  vi.stubEnv("GITHUB_TOKEN", "test-token");
});

afterAll(async () => {
  await getPrismaClient().$disconnect();
  await github.close();
  vi.unstubAllEnvs();
  database.remove();
});

beforeEach(async () => {
  github.reset();
  const prisma = getPrismaClient();
  await prisma.documentation.deleteMany();
  await prisma.repository.deleteMany();
  await prisma.integration.deleteMany();
  await prisma.environment.deleteMany();
  await prisma.component.deleteMany();
  await prisma.project.deleteMany();
  const { projects, components } = getCatalog();
  ({ id: projectId } = await projects.create({
    name: "Janus",
    description: null,
    status: "active",
  }));
  ({ id: componentId } = await components.create({
    projectId,
    name: "Janus API",
    description: null,
    type: "api",
    lifecycle: "production",
  }));
});

const request = (method: string, body?: unknown, query = "") =>
  new Request(`http://localhost/api${query}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const withId = (id: string) => ({ params: Promise.resolve({ id }) });

async function read(response: Response, status = 200) {
  const text = await response.text();
  expect(response.status, text).toBe(status);
  return text ? JSON.parse(text) : undefined;
}

const post = (body: object) =>
  documentationRoute.POST(
    request("POST", {
      title: "Guia",
      content: "# Guia",
      projectId,
      ...body,
    }),
  );
const create = async (body: object = {}) => read(await post(body), 201);
const patch = (id: string, body: object) =>
  documentRoute.PATCH(request("PATCH", body), withId(id));
const list = async (query = "") =>
  read(await documentationRoute.GET(request("GET", undefined, query)));

async function importRepository(name = "web") {
  await getIntegrations().connect("github");
  await getRepositories().import({
    provider: "github",
    fullNames: [`octo/${name}`],
    destination: { type: "none" },
  });
  const { items } = await getRepositories().list({ page: 1, pageSize: 1 });
  return items[0].id;
}

const importFiles = async (repositoryId: string, paths: string[]) =>
  read(
    await importRoute.POST(
      request("POST", { repositoryId, paths, projectId, componentId }),
    ),
  );

describe("written documents", () => {
  it("creates, edits, organizes and deletes", async () => {
    const created = await create({ componentId });
    expect(created).toMatchObject({
      project: { name: "Janus" },
      component: { name: "Janus API" },
      repository: null,
    });
    const updated = await read(await patch(created.id, { content: "Novo" }));
    expect(updated).toMatchObject({ title: "Guia", content: "Novo" });
    expect(updated.component.name).toBe("Janus API");
    const moved = await read(await patch(created.id, { projectId }));
    expect(moved.component).toBeNull();

    await create({ componentId });
    expect((await list(`?componentId=${componentId}`)).total).toBe(1);
    const page = await list(`?projectId=${projectId}`);
    expect(page.total).toBe(2);
    expect(page.items[0]).not.toHaveProperty("content");

    const remove = () =>
      documentRoute.DELETE(request("DELETE"), withId(created.id));
    await read(await remove(), 204);
    await read(await remove(), 404);
  });

  it("validates the text and the catalog link", async () => {
    const fields = async (body: object) =>
      (await read(await post(body), 400)).error.fields;
    expect(await fields({ title: " ", content: "\n" })).toEqual({
      title: "required",
      content: "required",
    });
    expect(await fields({ projectId: "missing" })).toEqual({
      projectId: "not_found",
    });
    expect(await fields({ componentId: "missing" })).toEqual({
      componentId: "not_found",
    });
  });

  it("keeps projects that still have documents", async () => {
    await create();
    await getCatalog().components.delete(componentId);
    const response = await projectRoute.DELETE(
      request("DELETE"),
      withId(projectId),
    );
    expect((await read(response, 409)).error.code).toBe(
      "project_has_documentation",
    );
  });

  it("finds text regardless of accents and case", async () => {
    await create({ content: "A CONFIGURAÇÃO da fila" });
    expect((await list("?q=configuracao")).total).toBe(1);
    expect((await list("?q=Configuração")).total).toBe(1);
    expect((await list("?q=outra")).total).toBe(0);
  });
});

describe("imported documents", () => {
  it("lists only Markdown files and imports the chosen ones", async () => {
    const repositoryId = await importRepository();
    const getFiles = async () =>
      read(
        await filesRoute.GET(
          request("GET", undefined, `?repositoryId=${repositoryId}`),
        ),
      );
    expect(
      (await getFiles()).items.map((file: { path: string }) => file.path),
    ).toEqual(["README.md", "docs/guide.md"]);

    expect(
      await importFiles(repositoryId, ["docs/guide.md", "docs/missing.md"]),
    ).toEqual({
      results: [
        { path: "docs/guide.md", status: "imported" },
        {
          path: "docs/missing.md",
          status: "failed",
          errorCode: "provider_not_found",
        },
      ],
    });
    expect(
      (await importFiles(repositoryId, ["docs/guide.md"])).results,
    ).toEqual([{ path: "docs/guide.md", status: "already_imported" }]);
    expect((await getFiles()).items).toMatchObject([
      { isImported: false },
      { isImported: true },
    ]);
    const { items } = await list();
    expect(items).toMatchObject([
      {
        title: "Guia de publicação",
        repository: { fullName: "octo/web" },
        component: { name: "Janus API" },
      },
    ]);
  });

  it.each([["../secret.md"], ["docs/../../a.md"], ["/a.md"], ["src/a.ts"]])(
    "rejects the path %s",
    async (path) => {
      const response = await importRoute.POST(
        request("POST", { repositoryId: "x", paths: [path], projectId }),
      );
      await read(response, 400);
    },
  );

  it("refreshes from the repository and keeps the catalog link", async () => {
    const repositoryId = await importRepository();
    await importFiles(repositoryId, ["docs/guide.md", "README.md"]);
    const { items } = await list("?q=guia");
    const [{ id }] = items;
    expect(
      (await read(await patch(id, { content: "Outro" }), 400)).error.fields,
    ).toEqual({ content: "imported" });

    github.state.files = { "docs/guide.md": "# Guia novo" };
    const refreshed = await read(
      await documentRefreshRoute.POST(request("POST", {}), withId(id)),
    );
    expect(refreshed).toMatchObject({
      title: "Guia novo",
      component: { name: "Janus API" },
    });
    expect(await read(await refreshRoute.POST(request("POST", {})))).toEqual({
      updated: 1,
      failed: ["README.md"],
    });
    expect((await list()).total).toBe(2);
  });

  it("keeps the text when the repository leaves Poke", async () => {
    const repositoryId = await importRepository("api");
    await importFiles(repositoryId, ["docs/guide.md"]);
    await getRepositories().delete(repositoryId);
    const [{ id }] = (await list()).items;
    const document = await read(
      await documentRoute.GET(request("GET"), withId(id)),
    );
    expect(document).toMatchObject({ repository: null, imageBaseUrl: null });
    expect(document.content).toContain("configuração");
    await read(await patch(id, { content: "Agora editável" }));
  });
});

describe("global search", () => {
  const search = async (q: string, status = 200) =>
    read(
      await searchRoute.GET(
        request("GET", undefined, `?${new URLSearchParams({ q })}`),
      ),
      status,
    );

  it("finds records of every module", async () => {
    await importRepository();
    await create({ content: "Como publicar o Janus em produção." });
    await getEnvironments().create({
      componentId,
      name: "Janus produção",
      kind: "production",
      url: "https://example.com",
      healthUrl: null,
      hosting: null,
      description: null,
    });
    const results = await search("janus");
    expect(results).toMatchObject({
      projects: [{ title: "Janus", href: "/catalog/janus" }],
      components: [{ title: "Janus API", detail: "Janus" }],
      repositories: [],
      documentation: [{ detail: "Como publicar o Janus em produção." }],
      environments: [{ detail: "Janus / Janus API" }],
    });
    expect((await search("octo")).repositories).toHaveLength(1);
    expect((await search("producao")).documentation).toHaveLength(1);
  });

  it("asks for at least two characters", async () => {
    expect((await search("a", 400)).error.fields).toEqual({ q: "too_short" });
  });
});

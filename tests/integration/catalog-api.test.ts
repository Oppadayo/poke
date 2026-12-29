import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import * as componentRoute from "@/app/api/components/[id]/route";
import * as componentsRoute from "@/app/api/components/route";
import * as projectRoute from "@/app/api/projects/[id]/route";
import * as projectsRoute from "@/app/api/projects/route";
import { getPrismaClient } from "@/core/database/client";
import { getCatalog } from "@/modules/catalog/infrastructure/catalog";
import { createTestDatabase } from "./test-database";

let database: ReturnType<typeof createTestDatabase>;

beforeAll(() => {
  database = createTestDatabase();
  vi.stubEnv("DATABASE_URL", database.url);
});

afterAll(async () => {
  await getPrismaClient().$disconnect();
  vi.unstubAllEnvs();
  database.remove();
});

beforeEach(async () => {
  await getPrismaClient().component.deleteMany();
  await getPrismaClient().project.deleteMany();
});

function request(method: string, body?: unknown, query = "") {
  return new Request(`http://localhost/api${query}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const withId = (id: string) => ({ params: Promise.resolve({ id }) });

async function createProject(body: object) {
  const response = await projectsRoute.POST(request("POST", body));
  expect(response.status).toBe(201);
  return response.json();
}

async function createComponent(body: object) {
  const response = await componentsRoute.POST(request("POST", body));
  expect(response.status).toBe(201);
  return response.json();
}

async function listProjects(query: string) {
  const response = await projectsRoute.GET(request("GET", undefined, query));
  expect(response.status).toBe(200);
  return response.json();
}

describe("projects API", () => {
  it("creates, reads, updates and deletes a project", async () => {
    const created = await createProject({ name: " Janus ", description: "" });
    expect(created).toMatchObject({
      name: "Janus",
      slug: "janus",
      description: null,
      status: "active",
      componentCount: 0,
    });

    const updated = await projectRoute.PATCH(
      request("PATCH", { status: "paused" }),
      withId(created.id),
    );
    expect(await updated.json()).toMatchObject({
      name: "Janus",
      slug: "janus",
      status: "paused",
    });

    const removed = await projectRoute.DELETE(
      request("DELETE"),
      withId(created.id),
    );
    expect(removed.status).toBe(204);
    const missing = await projectRoute.GET(request("GET"), withId(created.id));
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ error: { code: "not_found" } });
  });

  it("rejects duplicates on create and on update", async () => {
    await createProject({ name: "Janus" });
    const other = await createProject({ name: "Other" });

    const duplicate = await projectsRoute.POST(
      request("POST", { name: "JANUS" }),
    );
    expect(duplicate.status).toBe(409);
    expect(await duplicate.json()).toEqual({
      error: { code: "conflict", fields: { slug: "duplicate" } },
    });

    const renamed = await projectRoute.PATCH(
      request("PATCH", { slug: "janus" }),
      withId(other.id),
    );
    expect(renamed.status).toBe(409);
  });

  it.each([
    [{}, { name: "required" }],
    [{ name: "   " }, { name: "required" }],
    [{ name: "A", slug: "Not Valid" }, { slug: "invalid_slug" }],
    [{ name: "A", status: "unknown" }, { status: "invalid" }],
    [{ name: "New" }, { slug: "reserved" }],
  ])("rejects %j", async (body, fields) => {
    const response = await projectsRoute.POST(request("POST", body));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: { code: "validation_error", fields },
    });
  });

  it("rejects malformed JSON and other content types", async () => {
    const send = (body: string, type: string) =>
      projectsRoute.POST(
        new Request("http://localhost/api/projects", {
          method: "POST",
          headers: { "Content-Type": type },
          body,
        }),
      );
    expect((await send("{", "application/json")).status).toBe(400);
    expect((await send('{"name":"A"}', "text/plain")).status).toBe(415);
  });

  it("returns 404 when changing an unknown project", async () => {
    const patch = await projectRoute.PATCH(
      request("PATCH", { name: "A" }),
      withId("missing"),
    );
    const remove = await projectRoute.DELETE(
      request("DELETE"),
      withId("missing"),
    );
    expect([patch.status, remove.status]).toEqual([404, 404]);
  });

  it("searches ignoring case and accents, filters and paginates", async () => {
    await createProject({ name: "Gestão", status: "archived" });
    await createProject({ name: "beta", description: "Internal portal" });
    await createProject({ name: "Alpha" });

    const names = (page: { items: { name: string }[] }) =>
      page.items.map(({ name }) => name);

    expect(names(await listProjects(""))).toEqual(["Alpha", "beta", "Gestão"]);
    expect(names(await listProjects("?q=GESTAO"))).toEqual(["Gestão"]);
    expect(names(await listProjects("?q=portal"))).toEqual(["beta"]);
    expect(names(await listProjects("?status=archived"))).toEqual(["Gestão"]);
    expect(names(await listProjects("?q=beta&status=archived"))).toEqual([]);

    const second = await listProjects("?page=2&pageSize=2");
    expect(second).toMatchObject({ page: 2, pageSize: 2, total: 3 });
    expect(names(second)).toEqual(["Gestão"]);
    expect(await listProjects("?page=9&pageSize=2")).toMatchObject({ page: 2 });
  });

  it("rejects invalid filters", async () => {
    const response = await projectsRoute.GET(
      request("GET", undefined, "?status=x&page=0"),
    );
    expect(response.status).toBe(400);
  });
});

describe("components API", () => {
  it("creates, reads, updates and deletes a component", async () => {
    const project = await createProject({ name: "Janus" });
    const created = await createComponent({
      projectId: project.id,
      name: "Janus API",
      type: "api",
    });
    expect(created).toMatchObject({
      slug: "janus-api",
      lifecycle: "experimental",
    });

    const updated = await componentRoute.PATCH(
      request("PATCH", { lifecycle: "production", projectId: "other" }),
      withId(created.id),
    );
    expect(await updated.json()).toMatchObject({
      projectId: project.id,
      lifecycle: "production",
    });

    await componentRoute.DELETE(request("DELETE"), withId(created.id));
    const missing = await componentRoute.GET(
      request("GET"),
      withId(created.id),
    );
    expect(missing.status).toBe(404);
  });

  it("scopes slugs and listings to the project", async () => {
    const janus = await createProject({ name: "Janus" });
    const orders = await createProject({ name: "Repair Orders" });
    const web = { name: "Web", type: "web" };
    await createComponent({ ...web, projectId: janus.id });
    await createComponent({ ...web, projectId: orders.id });

    const duplicate = await componentsRoute.POST(
      request("POST", { ...web, projectId: janus.id }),
    );
    expect(duplicate.status).toBe(409);

    const response = await componentsRoute.GET(
      request("GET", undefined, `?projectId=${janus.id}&type=web`),
    );
    expect(await response.json()).toMatchObject({
      total: 1,
      items: [{ projectId: janus.id }],
    });
  });

  it("requires an existing project", async () => {
    const response = await componentsRoute.POST(
      request("POST", { projectId: "missing", name: "Web", type: "web" }),
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { fields: { projectId: "not_found" } },
    });
  });

  it("blocks deleting a project that still has components", async () => {
    const project = await createProject({ name: "Janus" });
    await createComponent({ projectId: project.id, name: "Web", type: "web" });

    const response = await projectRoute.DELETE(
      request("DELETE"),
      withId(project.id),
    );
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: { code: "project_has_components" },
    });
  });
});

it("summarizes the catalog", async () => {
  const janus = await createProject({ name: "Janus" });
  // Guarantees distinct update times, which define the order below.
  await new Promise((resolve) => setTimeout(resolve, 5));
  await createProject({ name: "Old", status: "archived" });
  await createComponent({ projectId: janus.id, name: "Web", type: "web" });

  const summary = await getCatalog().projects.summarize();

  expect(summary).toMatchObject({
    projectCount: 2,
    componentCount: 1,
    byStatus: { active: 1, paused: 0, archived: 1 },
  });
  expect(summary.recent.map(({ name }) => name)).toEqual(["Old", "Janus"]);
});

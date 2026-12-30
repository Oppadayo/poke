import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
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
import * as checkRoute from "@/app/api/environments/[id]/check/route";
import * as checksRoute from "@/app/api/environments/[id]/checks/route";
import * as environmentRoute from "@/app/api/environments/[id]/route";
import * as checkAllRoute from "@/app/api/environments/check/route";
import * as environmentsRoute from "@/app/api/environments/route";
import { getPrismaClient } from "@/core/database/client";
import { getCatalog } from "@/modules/catalog/infrastructure/catalog";
import { getEnvironments } from "@/modules/environments/infrastructure/environments";
import { createTestDatabase } from "./test-database";

let database: ReturnType<typeof createTestDatabase>;
let serviceStatus = 200;
const service = createServer((_request, response) => {
  response.writeHead(serviceStatus);
  response.end();
});
let serviceUrl: string;
let componentId: string;
let projectId: string;

beforeAll(async () => {
  database = createTestDatabase();
  await new Promise<void>((resolve) =>
    service.listen(0, "127.0.0.1", () => resolve()),
  );
  const { port } = service.address() as AddressInfo;
  serviceUrl = `http://127.0.0.1:${port}/`;
  vi.stubEnv("DATABASE_URL", database.url);
  vi.stubEnv("HEALTH_CHECK_ALLOWED_HOSTS", `127.0.0.1:${port}`);
});

afterAll(async () => {
  await getPrismaClient().$disconnect();
  service.close();
  vi.unstubAllEnvs();
  database.remove();
});

beforeEach(async () => {
  serviceStatus = 200;
  const prisma = getPrismaClient();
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
  environmentsRoute.POST(
    request("POST", {
      componentId,
      name: "Produção",
      kind: "production",
      url: serviceUrl,
      ...body,
    }),
  );
const create = async (body: object = {}) => read(await post(body), 201);
const patch = (id: string, body: object) =>
  environmentRoute.PATCH(request("PATCH", body), withId(id));
const check = async (id: string) =>
  read(await checkRoute.POST(request("POST", {}), withId(id)));
const getChecks = async (id: string) =>
  (await read(await checksRoute.GET(request("GET"), withId(id)))).items;
const list = async (query = "") =>
  read(await environmentsRoute.GET(request("GET", undefined, query)));

describe("environments API", () => {
  it("creates, updates and deletes an environment", async () => {
    const created = await create({ hosting: " ", healthUrl: "" });
    expect(created).toMatchObject({
      status: "unchecked",
      healthUrl: null,
      hosting: null,
      latestCheck: null,
      component: { name: "Janus API" },
      project: { slug: "janus" },
    });
    const updated = await read(await patch(created.id, { hosting: "Azure" }));
    expect(updated).toMatchObject({ hosting: "Azure", name: "Produção" });
    await read(
      await environmentRoute.DELETE(request("DELETE"), withId(created.id)),
      204,
    );
    await read(
      await environmentRoute.GET(request("GET"), withId(created.id)),
      404,
    );
  });

  it.each([
    "ftp://example.com",
    "javascript:alert(1)",
    "file:///etc/passwd",
    "https://user:secret@example.com",
    "example.com",
  ])("rejects the address %s", async (url) => {
    const { error } = await read(await post({ url }), 400);
    expect(error.fields).toEqual({ url: "invalid_url" });
    expect(
      (await read(await post({ healthUrl: url }), 400)).error.fields,
    ).toEqual({ healthUrl: "invalid_url" });
  });

  it("rejects duplicate names and unknown components", async () => {
    const { id } = await create();
    expect((await read(await post({}), 409)).error.fields).toEqual({
      name: "duplicate_name",
    });
    await create({ name: "Dev", kind: "development" });
    await read(await patch(id, { name: "Dev" }), 409);
    expect(
      (await read(await post({ componentId: "missing" }), 400)).error.fields,
    ).toEqual({ componentId: "not_found" });
  });

  it("keeps components that still have environments", async () => {
    await create();
    const response = await componentRoute.DELETE(
      request("DELETE"),
      withId(componentId),
    );
    expect((await read(response, 409)).error.code).toBe(
      "component_has_environments",
    );
  });
});

describe("health checks", () => {
  it("records each result and keeps the history", async () => {
    const { id } = await create();
    expect(await check(id)).toMatchObject({
      status: "up",
      latestCheck: { status: "up", httpStatus: 200 },
    });
    serviceStatus = 500;
    expect(await check(id)).toMatchObject({
      status: "down",
      latestCheck: { httpStatus: 500, errorCode: "http_error" },
    });
    const statuses = (await getChecks(id)).map(
      (item: { status: string }) => item.status,
    );
    expect(statuses).toEqual(["down", "up"]);
  });

  it("uses the health address and forgets the status when it changes", async () => {
    const { id } = await create({
      url: "http://10.0.0.1/",
      healthUrl: serviceUrl,
    });
    expect((await check(id)).status).toBe("up");
    expect((await read(await patch(id, { name: "Novo" }))).status).toBe("up");
    const moved = await read(await patch(id, { healthUrl: null }));
    expect(moved).toMatchObject({ status: "unchecked", latestCheck: null });
    expect((await check(id)).status).toBe("blocked");
    expect(await getChecks(id)).toHaveLength(2);
  });

  it("checks everything and summarizes the result", async () => {
    await create();
    await create({ name: "Rede interna", url: "http://192.168.0.1/" });
    expect(await read(await checkAllRoute.POST(request("POST", {})))).toEqual({
      unchecked: 0,
      up: 1,
      down: 0,
      blocked: 1,
    });
    expect((await list("?status=blocked")).items[0].name).toBe("Rede interna");
    expect((await list("?kind=staging")).total).toBe(0);
    expect((await list(`?projectId=${projectId}`)).total).toBe(2);
    expect(await getEnvironments().summarize()).toMatchObject({
      total: 2,
      down: [],
    });
  });

  it("keeps only the latest 100 checks", async () => {
    const { id } = await create();
    await getPrismaClient().healthCheck.createMany({
      data: Array.from({ length: 105 }, (_, index) => ({
        environmentId: id,
        status: "up" as const,
        checkedAt: new Date(Date.UTC(2026, 0, 1, 0, index)),
      })),
    });
    await check(id);
    expect(await getPrismaClient().healthCheck.count()).toBe(100);
    expect((await getChecks(id))[0].httpStatus).toBe(200);
  });
});

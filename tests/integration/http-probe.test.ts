import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { isPublicAddress } from "@/integrations/http-probe/address-policy";
import { createHttpProbe } from "@/integrations/http-probe/http-probe";

let server: Server;
let port: number;
const requests: string[] = [];

beforeAll(async () => {
  server = createServer((request, response) => {
    requests.push(request.url ?? "");
    if (request.url === "/slow") return;
    if (request.url === "/upgrade") {
      return request.socket.end(
        "HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: x\r\n\r\n",
      );
    }
    if (request.url === "/redirect") {
      response.writeHead(302, { Location: "/target" });
      return response.end();
    }
    if (request.url === "/endless") {
      response.writeHead(200);
      return response.write("first bytes");
    }
    response.writeHead(request.url === "/fail" ? 503 : 200);
    response.end();
  });
  await new Promise<void>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve()),
  );
  port = (server.address() as AddressInfo).port;
});

afterAll(() => {
  server.closeAllConnections();
  server.close();
});

describe("isPublicAddress", () => {
  it.each([
    "0.0.0.0",
    "10.1.2.3",
    "100.64.0.1",
    "127.0.0.1",
    "169.254.169.254",
    "172.31.255.255",
    "192.168.1.1",
    "224.0.0.1",
    "255.255.255.255",
    "::",
    "::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "::ffff:8.8.8.8",
    "64:ff9b::7f00:1",
    "2001:db8::1",
    "2002:7f00:1::",
    "fc00::1",
    "fe80::1",
    "ff02::1",
  ])("refuses %s", (address) => expect(isPublicAddress(address)).toBe(false));

  it.each(["1.1.1.1", "172.32.0.1", "8.8.8.8", "2606:4700:4700::1111"])(
    "accepts %s",
    (address) => expect(isPublicAddress(address)).toBe(true),
  );
});

describe("probe", () => {
  const blocked = {
    status: "blocked",
    errorCode: "blocked_address",
    httpStatus: null,
    latencyMs: null,
  };

  it.each([
    ["an address", (p: number) => `http://127.0.0.1:${p}/`],
    ["a name that resolves to it", (p: number) => `http://localhost:${p}/`],
    ["a decimal address", (p: number) => `http://2130706433:${p}/`],
    ["a short address", (p: number) => `http://127.1:${p}/`],
    ["IPv6", (p: number) => `http://[::1]:${p}/`],
    ["mapped IPv6", (p: number) => `http://[::ffff:127.0.0.1]:${p}/`],
    ["cloud metadata", () => "http://169.254.169.254/latest/meta-data/"],
  ])("never requests this machine through %s", async (_name, getUrl) => {
    const before = requests.length;
    const probe = createHttpProbe({ allowedHosts: [] });
    expect(await probe(getUrl(port))).toEqual(blocked);
    expect(requests).toHaveLength(before);
  });

  it("allows only the listed host and port", async () => {
    const probe = createHttpProbe({ allowedHosts: [`127.0.0.1:${port}`] });
    expect(await probe(`http://127.0.0.1:${port}/`)).toMatchObject({
      status: "up",
      httpStatus: 200,
      errorCode: null,
    });
    expect(await probe(`http://127.0.0.1:${port + 1}/`)).toEqual(blocked);
    expect(await probe(`http://localhost:${port}/`)).toEqual(blocked);
  });

  it("explains failures", async () => {
    const probe = createHttpProbe({ allowedHosts: ["127.0.0.1"] });
    expect(await probe(`http://127.0.0.1:${port}/fail`)).toMatchObject({
      status: "down",
      httpStatus: 503,
      errorCode: "http_error",
    });
    expect(await probe("http://127.0.0.1:1/")).toMatchObject({
      status: "down",
      errorCode: "connection_refused",
    });
    expect(await probe(`https://127.0.0.1:${port}/`)).toMatchObject({
      status: "down",
    });
  });

  it("does not follow redirects", async () => {
    const probe = createHttpProbe({ allowedHosts: ["127.0.0.1"] });
    expect(await probe(`http://127.0.0.1:${port}/redirect`)).toMatchObject({
      status: "up",
      httpStatus: 302,
    });
    expect(requests).not.toContain("/target");
  });

  it("gives up on slow servers and never waits for the body", async () => {
    const probe = createHttpProbe({
      allowedHosts: ["127.0.0.1"],
      timeout: 200,
    });
    expect(await probe(`http://127.0.0.1:${port}/slow`)).toMatchObject({
      status: "down",
      errorCode: "timeout",
    });
    expect((await probe(`http://127.0.0.1:${port}/endless`)).status).toBe("up");
  });

  it("ends when the server switches to another protocol", async () => {
    const probe = createHttpProbe({ allowedHosts: ["127.0.0.1"] });
    expect(await probe(`http://127.0.0.1:${port}/upgrade`)).toMatchObject({
      status: "down",
      errorCode: "connection_error",
    });
  });
});

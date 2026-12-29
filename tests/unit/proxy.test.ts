import { NextRequest } from "next/server";
import { expect, it } from "vitest";
import { proxy } from "@/proxy";

const statusFor = (host: string) =>
  proxy(new NextRequest("http://localhost/api", { headers: { host } })).status;

it.each(["localhost:3000", "127.0.0.1", "[::1]:3000", "LOCALHOST"])(
  "accepts the local host %s",
  (host) => expect(statusFor(host)).toBe(200),
);

it.each(["evil.example:3000", "localhost.evil.example", ""])(
  "rejects the host '%s'",
  (host) => expect(statusFor(host)).toBe(403),
);

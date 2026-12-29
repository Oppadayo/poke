import { NextResponse, type NextRequest } from "next/server";

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

/**
 * Poke has no authentication and shows private repository data. Checking the
 * host stops other sites from reading it by pointing their domain at this
 * machine (DNS rebinding).
 */
export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").replace(/:\d+$/, "");
  if (LOCAL_HOSTS.includes(host.toLowerCase())) return NextResponse.next();
  return new NextResponse("Forbidden host", { status: 403 });
}

export const config = { matcher: "/((?!_next/static).*)" };

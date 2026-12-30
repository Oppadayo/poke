import { NextResponse, type NextRequest } from "next/server";

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

/**
 * Poke has no authentication and shows private repository data. Checking the
 * host stops other sites from reading it by pointing their domain at this
 * machine (DNS rebinding).
 */
export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").replace(/:\d+$/, "");
  if (!LOCAL_HOSTS.includes(host.toLowerCase())) {
    return new NextResponse("Forbidden host", { status: 403 });
  }
  // Even unreadable responses would let other sites spend the GitHub quota.
  const site = request.headers.get("sec-fetch-site");
  const isOtherSite = site === "cross-site" || site === "same-site";
  if (isOtherSite && request.nextUrl.pathname.startsWith("/api/")) {
    return new NextResponse("Forbidden origin", { status: 403 });
  }
  return NextResponse.next();
}

export const config = { matcher: "/((?!_next/static).*)" };

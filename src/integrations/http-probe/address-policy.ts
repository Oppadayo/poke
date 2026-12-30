import { BlockList, isIPv4 } from "node:net";

const blockedV4 = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 3],
] as const) {
  blockedV4.addSubnet(network, prefix, "ipv4");
}

const publicV6 = new BlockList();
publicV6.addSubnet("2000::", 3, "ipv6");

/** Ranges inside 2000::/3 that are reserved or can carry an IPv4 address. */
const blockedV6 = new BlockList();
for (const [network, prefix] of [
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["3fff::", 20],
] as const) {
  blockedV6.addSubnet(network, prefix, "ipv6");
}

/** Everything that is not clearly on the public internet is refused. */
export function isPublicAddress(address: string): boolean {
  if (isIPv4(address)) return !blockedV4.check(address, "ipv4");
  return publicV6.check(address, "ipv6") && !blockedV6.check(address, "ipv6");
}

/** Entries are `host`, for any port, or `host:port`. */
export function isAllowedHost(url: URL, allowedHosts: string[]): boolean {
  const port = url.port || (url.protocol === "https:" ? "443" : "80");
  return (
    allowedHosts.includes(url.hostname) ||
    allowedHosts.includes(`${url.hostname}:${port}`)
  );
}

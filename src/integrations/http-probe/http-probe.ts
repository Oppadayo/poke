import { lookup as resolve } from "node:dns";
import * as http from "node:http";
import * as https from "node:https";
import { isIP, type LookupFunction } from "node:net";
import type {
  HealthProbe,
  ProbeResult,
} from "@/modules/environments/domain/environment";
import { isAllowedHost, isPublicAddress } from "./address-policy";

const BLOCKED_ADDRESS = "blocked_address";

interface ProbeOptions {
  /** Hosts that may be reached even on a local or private address. */
  allowedHosts: string[];
  timeout?: number;
}

/**
 * Validates the addresses the connection is about to use. Checking them in a
 * separate query would let a hostile DNS answer differently the second time.
 */
const publicLookup: LookupFunction = (hostname, options, callback) => {
  resolve(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, "", 0);
    if (!addresses.every(({ address }) => isPublicAddress(address))) {
      const blocked = Object.assign(new Error(BLOCKED_ADDRESS), {
        code: BLOCKED_ADDRESS,
      });
      return callback(blocked, "", 0);
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

function getErrorCode(error: unknown): string {
  const { name, code = "" } = error as { name?: string; code?: string };
  if (code === BLOCKED_ADDRESS) return code;
  if (name === "AbortError" || name === "TimeoutError") return "timeout";
  if (code === "ETIMEDOUT") return "timeout";
  if (code === "ENOTFOUND" || code === "EAI_AGAIN") return "dns_error";
  if (code === "ECONNREFUSED") return "connection_refused";
  if (/CERT|SSL|TLS|SELF_SIGNED|VERIFY/.test(code)) return "tls_error";
  return "connection_error";
}

/** Resolves with the status code as soon as the headers arrive. */
function requestStatus(url: URL, isTrusted: boolean, timeout: number) {
  return new Promise<number>((resolveStatus, reject) => {
    const { get } = url.protocol === "https:" ? https : http;
    get(
      url,
      {
        agent: false,
        headers: { "User-Agent": "poke-health-check", Accept: "*/*" },
        lookup: isTrusted ? undefined : publicLookup,
        signal: AbortSignal.timeout(timeout),
      },
      (response) => {
        resolveStatus(response.statusCode ?? 0);
        response.on("error", () => {});
        response.destroy();
      },
    )
      .on("error", reject)
      // A protocol switch closes the request without a response or an error.
      .on("close", () => reject(new Error("closed")));
  });
}

/**
 * Redirects are not followed: they could lead to a refused address, and the
 * service answering is enough to know it is up.
 */
export function createHttpProbe({
  allowedHosts,
  timeout = 5_000,
}: ProbeOptions): HealthProbe {
  return async (value): Promise<ProbeResult> => {
    const url = new URL(value);
    const isTrusted = isAllowedHost(url, allowedHosts);
    const hostname = url.hostname.replace(/^\[|\]$/g, "");
    const failure = { httpStatus: null, latencyMs: null };

    // Literal addresses never go through the lookup.
    if (!isTrusted && isIP(hostname) && !isPublicAddress(hostname)) {
      return { ...failure, status: "blocked", errorCode: BLOCKED_ADDRESS };
    }

    const start = performance.now();
    try {
      const httpStatus = await requestStatus(url, isTrusted, timeout);
      const isUp = httpStatus >= 200 && httpStatus < 400;
      return {
        status: isUp ? "up" : "down",
        httpStatus,
        latencyMs: Math.round(performance.now() - start),
        errorCode: isUp ? null : "http_error",
      };
    } catch (error) {
      const errorCode = getErrorCode(error);
      const status = errorCode === BLOCKED_ADDRESS ? "blocked" : "down";
      return { ...failure, status, errorCode };
    }
  };
}

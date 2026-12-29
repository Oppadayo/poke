import { describe, expect, it } from "vitest";
import { getSystemHealth } from "@/core/health/get-system-health";

describe("getSystemHealth", () => {
  it("reports ok when the database responds", async () => {
    expect(await getSystemHealth({ pingDatabase: async () => {} })).toEqual({
      status: "ok",
      checks: { database: "up" },
    });
  });

  it("reports an error and hands the cause to the logger", async () => {
    const cause = new Error("disk failure");
    const logged: unknown[] = [];
    const health = await getSystemHealth({
      pingDatabase: () => Promise.reject(cause),
      onError: (error) => logged.push(error),
    });
    expect(health).toEqual({ status: "error", checks: { database: "down" } });
    expect(logged).toEqual([cause]);
  });
});

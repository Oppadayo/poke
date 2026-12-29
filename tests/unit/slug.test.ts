import { describe, expect, it } from "vitest";
import {
  resolveProjectSlug,
  resolveSlug,
  SLUG_PATTERN,
  slugify,
} from "@/modules/catalog/domain/slug";

describe("slugify", () => {
  it.each([
    ["Repair Orders", "repair-orders"],
    ["  Gestão & Operação!  ", "gestao-operacao"],
    ["日本", ""],
  ])("turns %j into %j", (text, slug) => expect(slugify(text)).toBe(slug));

  it("stays valid when a long name is cut at a separator", () => {
    expect(slugify(`${"a".repeat(79)} b`)).toMatch(SLUG_PATTERN);
  });
});

describe("resolveSlug", () => {
  it("prefers the given slug and derives one otherwise", () => {
    expect(resolveSlug("Janus", "custom")).toBe("custom");
    expect(resolveSlug("Janus", "")).toBe("janus");
  });

  it("asks for a slug when the name cannot produce one", () => {
    expect(() => resolveSlug("日本")).toThrow(
      expect.objectContaining({ fields: { slug: "required" } }),
    );
  });

  it("rejects project slugs that collide with routes", () => {
    expect(() => resolveProjectSlug("New")).toThrow(
      expect.objectContaining({ fields: { slug: "reserved" } }),
    );
  });
});

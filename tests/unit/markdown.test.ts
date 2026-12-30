import { describe, expect, it } from "vitest";
import {
  getMarkdownTitle,
  getSnippet,
  withoutTitle,
} from "@/modules/documentation/domain/markdown";

describe("getMarkdownTitle", () => {
  it.each([
    ["# Guia **rápido** #\n\nTexto", "Guia rápido"],
    ["Texto\n\n# [Poke](https://x.dev) `v1`", "Poke v1"],
    ["```sh\n# comentário\n```\n\n# Título", "Título"],
    ["# C#", "C#"],
    ["## Só seção", "guide.md"],
    ["", "guide.md"],
  ])("reads %j", (content, title) => {
    expect(getMarkdownTitle(content, "docs/guide.md")).toBe(title);
  });

  it.each([" ", "[", "<", "#"])(
    "reads a long line of %j without blocking the server",
    (character) => {
      const start = performance.now();
      getMarkdownTitle(`# a${character.repeat(12_000)}b`, "guide.md");
      expect(performance.now() - start).toBeLessThan(200);
    },
  );
});

describe("getSnippet", () => {
  it("shows the original text around a match without accents", () => {
    const content = `${"a ".repeat(100)}Configuração da **fila** ${"b ".repeat(100)}`;
    const snippet = getSnippet(content, "configuracao");
    expect(snippet).toMatch(/^….*Configuração da fila.*…$/);
    expect(snippet.length).toBeLessThan(170);
  });

  it("is empty when only the title matches", () => {
    expect(getSnippet("Texto", "guia")).toBe("");
  });
});

describe("withoutTitle", () => {
  it("drops only an opening heading equal to the title", () => {
    expect(withoutTitle("# Guia\n\nTexto", "Guia")).toBe("\nTexto");
    expect(withoutTitle("# Outro\n\nTexto", "Guia")).toBe("# Outro\n\nTexto");
    expect(withoutTitle("Texto\n\n# Guia", "Guia")).toBe("Texto\n\n# Guia");
  });
});

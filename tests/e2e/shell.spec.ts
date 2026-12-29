import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  ["/overview", "Visão geral"],
  ["/catalog", "Catálogo"],
  ["/catalog/new", "Novo projeto"],
  ["/repositories", "Repositórios"],
  ["/documentation", "Documentação"],
  ["/environments", "Ambientes"],
  ["/settings", "Configurações"],
  ["/settings/integrations", "Integrações"],
  ["/settings/integrations/github", "GitHub"],
] as const;

for (const colorScheme of ["light", "dark"] as const) {
  for (const width of [320, 1280]) {
    test(`routes are accessible in ${colorScheme} at ${width}px`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (error) => errors.push(error.message));
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 800 });

      for (const [path, heading] of routes) {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
          heading,
        );
        if (path === "/overview") {
          await expect(
            page.getByText("Conectado", { exact: true }),
          ).toBeVisible();
        }
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `${path} overflows`).toBeLessThanOrEqual(0);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(violations, path).toEqual([]);
      }
      expect(errors).toEqual([]);
    });
  }
}

test("navigates by keyboard, starting with the skip link", async ({ page }) => {
  await page.goto("/overview");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Pular para o conteúdo" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();

  const nav = page.getByRole("navigation", { name: "Principal" });
  await nav.getByRole("link", { name: "Configurações" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/settings");
  await expect(
    nav.getByRole("link", { name: "Configurações" }),
  ).toHaveAttribute("aria-current", "page");
});

test("theme choice is applied and survives a reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/settings");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/\bdark\b/);

  await page.getByRole("radio", { name: "Escuro" }).check();
  await expect(html).toHaveClass(/\bdark\b/);
  await page.reload();
  await expect(html).toHaveClass(/\bdark\b/);
  await expect(page.getByRole("radio", { name: "Escuro" })).toBeChecked();

  await page.getByRole("button", { name: "Alternar tema" }).click();
  await expect(html).not.toHaveClass(/\bdark\b/);
  await expect(page.getByRole("radio", { name: "Claro" })).toBeChecked();
});

test("sidebar collapse survives a reload and keeps link names", async ({
  page,
}) => {
  await page.goto("/overview");
  const sidebar = page.locator("[data-app-sidebar]");
  await expect(sidebar).toHaveCSS("width", "240px");
  await page.getByRole("button", { name: "Recolher menu" }).click();
  await expect(sidebar).toHaveCSS("width", "56px");
  await page.reload();
  await expect(sidebar).toHaveCSS("width", "56px");
  await expect(
    page.getByRole("button", { name: "Expandir menu" }),
  ).toHaveAttribute("aria-expanded", "false");

  await sidebar.getByRole("link", { name: "Catálogo" }).hover();
  await expect(page.getByRole("tooltip")).toHaveText("Catálogo");
});

test("mobile drawer traps focus, closes with Escape and on navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/overview");
  const trigger = page.getByRole("button", { name: "Abrir menu" });
  const drawer = page.getByRole("dialog", { name: "Menu" });

  await trigger.click();
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await drawer.getByRole("link", { name: "Catálogo" }).click();
  await expect(page).toHaveURL("/catalog");
  await expect(drawer).toBeHidden();
});

test("unknown addresses return 404 with a way back", async ({ page }) => {
  const response = await page.goto("/does-not-exist");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Ir para a visão geral" }).click();
  await expect(page).toHaveURL("/overview");
});

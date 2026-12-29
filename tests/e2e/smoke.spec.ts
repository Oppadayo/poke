import { expect, test } from "@playwright/test";

test("root redirects to the overview", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/overview");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByText("Conectado", { exact: true })).toBeVisible();
});

test("health endpoint reports a live database connection", async ({
  request,
}) => {
  const response = await request.get("/api/health");

  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toBe("no-store");
  expect(await response.json()).toEqual({
    status: "ok",
    checks: { database: "up" },
  });
});

test("overview checks the system again on demand", async ({ page }) => {
  await page.goto("/overview");
  const refreshed = page.waitForResponse(
    (r) => r.url().includes("/overview") && r.request().method() === "GET",
  );
  await page.getByRole("button", { name: "Verificar novamente" }).click();
  expect((await refreshed).ok()).toBe(true);
  await expect(page.getByText("Conectado", { exact: true })).toBeVisible();
});

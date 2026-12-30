import { expect, test } from "@playwright/test";
import { collectErrors, expectAccessible } from "../support/page-checks";

// The connection is shared, so these run in order.
test.describe.configure({ mode: "serial" });

test("asks to connect before importing", async ({ page }) => {
  await page.goto("/repositories/import");
  await expect(page.getByText("GitHub não conectado")).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("link", { name: "Conectar o GitHub" }).click();
  await expect(page).toHaveURL("/settings/integrations/github");
  await page.getByRole("button", { name: "Conectar", exact: true }).click();
  await expect(page.getByText("Conectado como octo")).toBeVisible();
  await expect(page.getByRole("definition").getByText("octo")).toBeVisible();
});

test("imports several repositories and shows them across Poke", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto("/repositories/import");
  const submit = page.getByRole("button", { name: /^Importar/ });
  await expect(submit).toBeDisabled();
  await expectAccessible(page);

  await page.getByRole("searchbox", { name: "Pesquisar" }).fill("octo/w");
  await expect(page.getByText("1 repositório", { exact: true })).toBeVisible();
  await page.getByRole("checkbox", { name: /octo\/web/ }).check();
  await page.getByRole("searchbox", { name: "Pesquisar" }).fill("");
  await page.getByRole("checkbox", { name: /octo\/api/ }).check();

  await page.getByRole("radio", { name: "Vincular a um projeto" }).check();
  await page.getByRole("button", { name: "Importar 2 repositórios" }).click();
  await expect(page.getByText("Preencha este campo.")).toBeVisible();
  await page.getByRole("radio", { name: "Criar um projeto" }).check();
  await page.getByRole("button", { name: "Importar 2 repositórios" }).click();

  await expect(page).toHaveURL("/repositories");
  await expect(page.getByRole("link", { name: "octo/web" })).toBeVisible();
  await page
    .getByRole("combobox", { name: "Visibilidade" })
    .selectOption({ label: "Privado" });
  await expect(page.getByRole("link", { name: "octo/web" })).toBeHidden();
  await expect(page.getByRole("link", { name: "octo/api" })).toBeVisible();

  await page.goto("/overview");
  const summary = page.getByRole("region", { name: "Repositórios" });
  await expect(summary.getByText("Commit 0 of web")).toBeVisible();
  await expect(summary.getByText("TypeScript")).toBeVisible();
  await expectAccessible(page);

  await page.goto("/catalog/web");
  await page.getByRole("link", { name: "octo/web" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("octo/web");
  expect(errors).toEqual([]);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`repository tabs are accessible at 320px in ${colorScheme}`, async ({
    page,
    request,
  }) => {
    const errors = collectErrors(page);
    // The screenshot of the fake README does not exist.
    await page.route("https://raw.githubusercontent.com/**", (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>',
      }),
    );
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 800 });
    const response = await request.get("/api/repositories?q=octo/web");
    const [{ id }] = (await response.json()).items;
    await page.goto(`/repositories/${id}`);

    const content = {
      "Visão geral": "75%",
      README: "Portal web client.",
      Commits: "Commit 0 of web",
      Branches: "Protegida",
      "Pull requests": "feature → main",
      Issues: "Broken button",
      Actions: "Workflow 2",
      Releases: "First release",
      Configurações: "Remover do Poke",
    };
    for (const [tab, text] of Object.entries(content)) {
      await page.getByRole("tab", { name: tab }).click();
      const panel = page.getByRole("tabpanel", { name: tab });
      await expect(panel.getByText(text).first()).toBeVisible();
      await expectAccessible(page);
    }
    await expect(page).toHaveURL(/\?tab=settings$/);
    await page.reload();
    await expect(
      page.getByRole("tab", { name: "Configurações" }),
    ).toHaveAttribute("aria-selected", "true");
    await expect(
      page.getByRole("tab", { name: "Configurações" }),
    ).toBeInViewport({ ratio: 0.95 });
    expect(errors).toEqual([]);
  });
}

test("renders the README without running its content", async ({
  page,
  request,
}) => {
  const response = await request.get("/api/repositories?q=octo/web");
  const [{ id }] = (await response.json()).items;
  await page.goto(`/repositories/${id}?tab=readme`);
  const panel = page.getByRole("tabpanel");
  await expect(panel.getByRole("link", { name: "Guide" })).toHaveAttribute(
    "href",
    "https://github.com/octo/web/blob/main/docs/guide.md",
  );
  await expect(panel.getByRole("img", { name: "Screenshot" })).toHaveAttribute(
    "src",
    "https://raw.githubusercontent.com/octo/web/main/docs/shot.png",
  );
  await expect(panel.getByRole("link", { name: "Unsafe" })).toHaveCount(0);
  await expect(panel).not.toContainText("window.hacked");
  expect(await page.evaluate(() => "hacked" in window)).toBe(false);
});

test("pages commits, links a component and removes the repository", async ({
  page,
  request,
}) => {
  const project = await (
    await request.post("/api/projects", { data: { name: "GitHub Link" } })
  ).json();
  await request.post("/api/components", {
    data: { projectId: project.id, name: "Link API", type: "api" },
  });
  const response = await request.get("/api/repositories?q=octo/api");
  const [{ id }] = (await response.json()).items;

  await page.goto(`/repositories/${id}?tab=commits`);
  await page.getByRole("button", { name: "Próxima" }).click();
  await expect(page.getByText("Commit 44 of api")).toBeVisible();
  await expect(page.getByRole("button", { name: "Próxima" })).toBeDisabled();

  await page.getByRole("tab", { name: "Configurações" }).click();
  await page
    .getByRole("combobox", { name: "Projeto" })
    .selectOption({ label: "GitHub Link" });
  await page
    .getByRole("combobox", { name: "Componente" })
    .selectOption({ label: "Link API" });
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByText("Vínculo salvo")).toBeVisible();
  await page.getByRole("tab", { name: "Visão geral" }).click();
  await expect(
    page.getByRole("link", { name: "GitHub Link / Link API" }),
  ).toBeVisible();

  await page.getByRole("tab", { name: "Configurações" }).click();
  await page.getByRole("button", { name: "Remover repositório" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Remover repositório" })
    .click();
  await expect(page).toHaveURL("/repositories");
  await expect(page.getByRole("link", { name: "octo/web" })).toBeVisible();
  await expect(page.getByRole("link", { name: "octo/api" })).toBeHidden();
});

test("imports documents and draws their diagrams", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/documentation/import");
  await page
    .getByRole("combobox", { name: "Repositório" })
    .selectOption({ label: "octo/web" });
  await page.getByRole("checkbox", { name: "docs/guide.md" }).check();
  await expect(page.getByText("docs/huge.md")).toBeHidden();
  await expect(page.getByRole("combobox", { name: "Projeto" })).toHaveValue(
    /.+/,
  );
  await expectAccessible(page);
  await page.getByRole("button", { name: "Importar 1 documento" }).click();

  await expect(page).toHaveURL("/documentation");
  await page.getByRole("link", { name: "Guia de publicação" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Guia de publicação",
  );
  await expect(page).toHaveTitle(/Guia de publicação/);
  const diagram = page.getByRole("img", { name: "Diagrama" });
  await expect(diagram.locator("svg")).toBeVisible();
  await expect(diagram).toContainText("API");
  await expectAccessible(page);
  await page.setViewportSize({ width: 320, height: 800 });
  await expectAccessible(page);

  await page.getByRole("button", { name: "Atualizar do repositório" }).click();
  await expect(page.getByText("foi atualizado")).toBeVisible();
  await page.getByRole("link", { name: "Editar vínculo" }).click();
  await expect(page.getByRole("combobox", { name: "Projeto" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Título" })).toHaveCount(0);

  await page.goto("/documentation/import");
  await page
    .getByRole("combobox", { name: "Repositório" })
    .selectOption({ label: "octo/web" });
  await expect(
    page.getByRole("checkbox", { name: "docs/guide.md" }),
  ).toBeDisabled();
  expect(errors).toEqual([]);
});

test("syncs, disconnects and keeps what was imported", async ({ page }) => {
  await page.goto("/settings/integrations/github");
  await page.getByRole("button", { name: "Sincronizar" }).click();
  await expect(page.getByRole("cell", { name: "Concluída" })).toBeVisible();
  await expectAccessible(page);

  await page.getByRole("button", { name: "Desconectar" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Desconectar" })
    .click();
  await expect(
    page.getByRole("button", { name: "Conectar", exact: true }),
  ).toBeVisible();

  await page.goto("/repositories");
  await expect(page.getByRole("link", { name: "octo/web" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sincronizar" })).toBeHidden();
});

test("only answers requests addressed to this machine", async ({ request }) => {
  const response = await request.get("/api/repositories", {
    headers: { Host: "evil.example" },
  });
  expect(response.status()).toBe(403);
});

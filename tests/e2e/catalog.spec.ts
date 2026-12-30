import { expect, test, type APIRequestContext } from "@playwright/test";
import { collectErrors, expectAccessible } from "../support/page-checks";

async function createProject(request: APIRequestContext, name: string) {
  const response = await request.post("/api/projects", { data: { name } });
  expect(response.status()).toBe(201);
  return response.json();
}

test("manages a project and its components from start to finish", async ({
  page,
}) => {
  const errors = collectErrors(page);

  await page.goto("/catalog/new");
  await page.getByRole("button", { name: "Cadastrar projeto" }).click();
  await expect(page.getByText("Preencha este campo.")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Nome" })).toBeFocused();

  await page.getByRole("textbox", { name: "Nome" }).fill("Janus Gestão");
  await expect(page.getByText('será "janus-gestao"')).toBeVisible();
  await page.getByRole("button", { name: "Cadastrar projeto" }).click();
  await expect(page).toHaveURL("/catalog/janus-gestao");
  await expect(page).toHaveTitle("Janus Gestão · Poke");
  await expect(page.getByText("Nenhum componente cadastrado")).toBeVisible();

  await page.getByRole("button", { name: "Adicionar componente" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox", { name: "Nome" }).fill("Janus API");
  await dialog
    .getByRole("combobox", { name: "Tipo" })
    .selectOption({ label: "API" });
  await dialog.getByRole("button", { name: "Adicionar componente" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("heading", { name: "Janus API" })).toBeVisible();

  await page.getByRole("button", { name: "Editar Janus API" }).click();
  await dialog
    .getByRole("combobox", { name: "Ciclo de vida" })
    .selectOption({ label: "Produção" });
  await dialog.getByRole("button", { name: "Salvar" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("listitem").getByText("Produção")).toBeVisible();

  const confirmation = page.getByRole("alertdialog");
  await page.getByRole("button", { name: "Excluir", exact: true }).click();
  await expect(confirmation).toContainText("ainda tem componentes");
  await expect(
    confirmation.getByRole("button", { name: "Excluir projeto" }),
  ).toBeHidden();
  await confirmation.getByRole("button", { name: "Fechar" }).click();

  await page.getByRole("button", { name: "Excluir Janus API" }).click();
  await confirmation
    .getByRole("button", { name: "Excluir componente" })
    .click();
  await expect(page.getByText("Nenhum componente cadastrado")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Adicionar componente" }),
  ).toBeFocused();

  await page.getByRole("link", { name: "Editar", exact: true }).click();
  await expect(page).toHaveURL("/catalog/janus-gestao/edit");
  await page.getByRole("textbox", { name: "Nome" }).fill("Janus Renomeado");
  await page
    .getByRole("textbox", { name: "Identificador" })
    .fill("janus-renomeado");
  await page
    .getByRole("combobox", { name: "Situação" })
    .selectOption({ label: "Pausado" });
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page).toHaveURL("/catalog/janus-renomeado");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Janus Renomeado",
  );
  await expect(page.getByRole("definition").getByText("Pausado")).toBeVisible();

  await page.getByRole("button", { name: "Excluir", exact: true }).click();
  await confirmation.getByRole("button", { name: "Excluir projeto" }).click();
  await expect(page).toHaveURL("/catalog");
  await expect(page.getByText("Janus Renomeado foi excluído")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Janus Renomeado" }),
  ).toBeHidden();
  expect(errors).toEqual([]);
});

test("explains a duplicate identifier and starts the next form empty", async ({
  page,
  request,
}) => {
  await createProject(request, "Duplicado");
  await page.goto("/catalog/new");
  await page.getByRole("textbox", { name: "Nome" }).fill("Duplicado");
  await page.getByRole("button", { name: "Cadastrar projeto" }).click();
  await expect(page.getByText("já está em uso")).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Identificador" }),
  ).toBeFocused();

  await page
    .getByRole("textbox", { name: "Identificador" })
    .fill("duplicado-2");
  await page.getByRole("button", { name: "Cadastrar projeto" }).click();
  await expect(page).toHaveURL("/catalog/duplicado-2");

  const nav = page.getByRole("navigation", { name: "Principal" });
  await nav.getByRole("link", { name: "Catálogo" }).click();
  await page.getByRole("link", { name: "Novo projeto" }).click();
  await expect(page.getByRole("textbox", { name: "Nome" })).toHaveValue("");
});

test("searches, filters and paginates with the state in the URL", async ({
  page,
  request,
}) => {
  await Promise.all(
    Array.from({ length: 21 }, (_, index) =>
      createProject(request, `Lista ${String(index + 1).padStart(2, "0")}`),
    ),
  );
  await page.goto("/catalog");
  await page
    .getByRole("searchbox", { name: "Pesquisar" })
    .pressSequentially("LISTA");
  await expect(page.getByText("21 projetos")).toBeVisible();
  await expect(page).toHaveURL("/catalog?q=LISTA");

  await page.getByRole("button", { name: "Próxima" }).click();
  await expect(page.getByText("Página 2 de 2")).toBeVisible();
  await expect(page.getByRole("link", { name: "Lista 21" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("searchbox", { name: "Pesquisar" })).toHaveValue(
    "LISTA",
  );
  await expect(page.getByRole("link", { name: "Lista 21" })).toBeVisible();

  await page
    .getByRole("combobox", { name: "Situação" })
    .selectOption({ label: "Arquivado" });
  await expect(page.getByText("Nenhum projeto encontrado")).toBeVisible();
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  await expect(page).toHaveURL("/catalog");
  await expect(page.getByRole("searchbox", { name: "Pesquisar" })).toHaveValue(
    "",
  );
  await expect(page.getByRole("table")).toBeVisible();
});

test("overview reflects the catalog after a change", async ({ page }) => {
  await page.goto("/overview");
  await page.getByRole("link", { name: "Ver catálogo" }).click();
  await page.getByRole("link", { name: "Novo projeto" }).click();
  await page.getByRole("textbox", { name: "Nome" }).fill("Recente");
  await page.getByRole("button", { name: "Cadastrar projeto" }).click();
  await expect(page).toHaveURL("/catalog/recente");

  const nav = page.getByRole("navigation", { name: "Principal" });
  await nav.getByRole("link", { name: "Visão geral" }).click();
  await expect(page).toHaveURL("/overview");
  await expect(page.getByText("Atualizados recentemente")).toBeVisible();
});

test("shows a recoverable error when the list cannot be loaded", async ({
  page,
}) => {
  await page.route("**/api/projects?*", (route) => route.abort());
  await page.goto("/catalog");
  await expect(page.getByText("Sem resposta do servidor")).toBeVisible();
  await page.unroute("**/api/projects?*");
  await page.getByRole("button", { name: "Tentar de novo" }).click();
  await expect(
    page
      .getByRole("searchbox", { name: "Pesquisar" })
      .or(page.getByText("Nenhum projeto cadastrado")),
  ).toBeVisible();
});

test("unknown projects explain what happened", async ({ page }) => {
  await page.goto("/catalog/does-not-exist");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Projeto não encontrado",
  );
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`catalog pages are accessible in ${colorScheme}, down to 320px`, async ({
    page,
    request,
  }) => {
    const { id, slug } = await createProject(request, `Acesso ${colorScheme}`);
    await request.post("/api/components", {
      data: { projectId: id, name: "Um componente", type: "service" },
    });
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });

    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      for (const path of ["", "/edit"]) {
        await page.goto(`/catalog/${slug}${path}`);
        await expect(
          path
            ? page.getByRole("textbox", { name: "Nome" })
            : page.getByRole("heading", { name: "Um componente" }),
        ).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
        await expectAccessible(page);
      }
      await page.goto(`/catalog?q=${slug}`);
      await expect(page.getByRole("table")).toBeVisible();
      await expectAccessible(page);
    }

    await page.goto(`/catalog/${slug}`);
    await page.getByRole("button", { name: "Editar Um componente" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Excluir Um componente" }).click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await expectAccessible(page);
  });
}

test("a long project name fits the overview at 320px", async ({
  page,
  request,
}) => {
  // The longest name accepted.
  const name = "Portal com um nome bem comprido ".padEnd(80, "x");
  await createProject(request, name);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/overview");
  await expect(page.getByRole("link", { name })).toBeVisible();
  await expectAccessible(page);
});

test("opens a project clicked before the search is applied", async ({
  page,
  request,
}) => {
  const { slug } = await createProject(request, "Clique rápido");
  await page.goto(`/catalog?q=${slug}`);
  const link = page.getByRole("link", { name: "Clique rápido" });
  await expect(link).toBeVisible();
  await page.getByRole("searchbox", { name: "Pesquisar" }).fill("clique");
  await link.click();
  await expect(page).toHaveURL(`/catalog/${slug}`);
  await page.goBack();
  await expect(page).toHaveURL("/catalog?q=clique");
});

import { expect, test, type APIRequestContext } from "@playwright/test";
import { collectErrors, expectAccessible } from "../support/page-checks";

/** Allowed in `HEALTH_CHECK_ALLOWED_HOSTS` by `serve.mjs`. */
const SERVICE = "http://localhost:3101";

async function createComponent(request: APIRequestContext, name: string) {
  const project = await (
    await request.post("/api/projects", { data: { name } })
  ).json();
  const component = await (
    await request.post("/api/components", {
      data: { projectId: project.id, name: `${name} API`, type: "api" },
    })
  ).json();
  return { project, component };
}

test("registers, checks, edits and deletes an environment", async ({
  page,
  request,
}) => {
  const errors = collectErrors(page);
  const { project } = await createComponent(request, "Checkout");
  await page.goto("/environments/new");
  await page.getByRole("button", { name: "Cadastrar ambiente" }).click();
  await expect(page.getByRole("combobox", { name: "Projeto" })).toBeFocused();
  await expectAccessible(page);

  await page
    .getByRole("combobox", { name: "Projeto" })
    .selectOption({ label: "Checkout" });
  await page
    .getByRole("combobox", { name: "Componente" })
    .selectOption({ label: "Checkout API" });
  await page.getByRole("textbox", { name: "Nome" }).fill("Produção");
  const address = page.getByRole("textbox", { name: "Endereço", exact: true });
  await address.fill("ftp://example.com");
  await page.getByRole("button", { name: "Cadastrar ambiente" }).click();
  await expect(page.getByText(/^Use um endereço completo/)).toBeVisible();
  await address.fill(`${SERVICE}/ok`);
  await page.getByRole("button", { name: "Cadastrar ambiente" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Produção");
  const status = page.getByRole("region", { name: "Situação" });
  await expect(status).toContainText("Não verificado");
  await page.getByRole("button", { name: "Verificar agora" }).click();
  await expect(status).toContainText("Respondendo");
  await expect(status).toContainText(/HTTP 200 em \d+ ms/);

  await page.getByRole("link", { name: "Editar" }).click();
  await page
    .getByRole("textbox", { name: "Endereço de verificação" })
    .fill(`${SERVICE}/down`);
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(status).toContainText("Não verificado");
  await page.getByRole("button", { name: "Verificar agora" }).click();
  await expect(status).toContainText("Com falha");
  const history = page.getByRole("region", { name: "Histórico" });
  await expect(history.getByRole("row")).toHaveCount(3);
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await expectAccessible(page);
  }

  await page.goto("/overview");
  const summary = page.getByRole("region", { name: "Ambientes" });
  await expect(summary.getByRole("listitem")).toContainText(["HTTP 503"]);
  await expectAccessible(page);
  await page.goto(`/catalog/${project.slug}`);
  await page
    .getByRole("region", { name: "Ambientes" })
    .getByRole("link", { name: "Produção" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Produção");

  await page.getByRole("button", { name: "Excluir" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Excluir ambiente" })
    .click();
  await expect(page).toHaveURL("/environments");
  await expect(page.getByText("Produção foi excluído")).toBeVisible();
  expect(errors).toEqual([]);
});

test("explains why a private address is not checked and filters the list", async ({
  page,
  request,
}) => {
  const { component } = await createComponent(request, "Metadata");
  await request.post("/api/environments", {
    data: {
      componentId: component.id,
      name: "Interno",
      kind: "staging",
      url: "http://169.254.169.254/latest",
    },
  });
  await page.goto("/environments");
  await page.getByRole("searchbox", { name: "Pesquisar" }).fill("metadata");
  await expect(page.getByText("1 ambiente", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Interno" }).click();
  await page.getByRole("button", { name: "Verificar agora" }).click();
  const status = page.getByRole("region", { name: "Situação" });
  await expect(status).toContainText("Bloqueado");
  await expect(status).toContainText("HEALTH_CHECK_ALLOWED_HOSTS");

  await page.goto("/environments?q=metadata");
  await page.getByRole("button", { name: "Verificar todos" }).click();
  await expect(page.getByText("Verificação concluída")).toBeVisible();
  const situation = page.getByRole("combobox", { name: "Situação" });
  await situation.selectOption({ label: "Bloqueado" });
  await expect(page.getByRole("link", { name: "Interno" })).toBeVisible();
  await expectAccessible(page);
  await situation.selectOption({ label: "Respondendo" });
  await expect(page.getByText("Nenhum ambiente encontrado")).toBeVisible();
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  await expect(situation).toHaveValue("");
});

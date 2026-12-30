import { expect, test } from "@playwright/test";
import { collectErrors, expectAccessible } from "../support/page-checks";

const CONTENT = `# Plantão

Ligue para a **equipe** quando a fila parar.

<img src=x onerror="window.hacked = true">

[Perigoso](javascript:alert(1))

\`\`\`mermaid
isto não é um diagrama
\`\`\`
`;

test("writes a document, finds it from any page and deletes it", async ({
  page,
  request,
}) => {
  const errors = collectErrors(page);
  const response = await request.post("/api/projects", {
    data: { name: "Suporte" },
  });
  const project = await response.json();

  await page.goto("/documentation/new");
  await page.getByRole("button", { name: "Criar documento" }).click();
  await expect(page.getByRole("combobox", { name: "Projeto" })).toBeFocused();
  await expect(page.getByText("Preencha este campo.")).toHaveCount(3);
  await page
    .getByRole("combobox", { name: "Projeto" })
    .selectOption({ label: "Suporte" });
  await page.getByRole("textbox", { name: "Título" }).fill("Plantão");
  await page.getByRole("textbox", { name: "Texto em Markdown" }).fill(CONTENT);
  await page.getByRole("button", { name: "Ver prévia" }).click();
  const preview = page.getByRole("region", { name: "Prévia" });
  await expect(preview.getByText("equipe")).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Criar documento" }).click();

  await expect(page.getByRole("heading", { name: "Plantão" })).toHaveCount(1);
  await expect(page).toHaveTitle(/Plantão/);
  const article = page.getByRole("article");
  await expect(article.getByRole("link", { name: "Perigoso" })).toHaveCount(0);
  await expect(article.getByRole("img")).toHaveCount(0);
  // An invalid diagram stays as text.
  await expect(article.getByText("isto não é um diagrama")).toBeVisible();
  expect(await page.evaluate(() => "hacked" in window)).toBe(false);
  await expectAccessible(page);

  await page.goto("/catalog");
  await expect(page.getByRole("table")).toBeVisible();
  await page.keyboard.press("Control+K");
  const dialog = page.getByRole("dialog", { name: "Pesquisar no Poke" });
  await expect(dialog.getByRole("searchbox")).toBeFocused();
  await dialog.getByRole("searchbox").fill("fila parar");
  await expect(dialog.getByRole("status")).toHaveText("1 resultado");
  await expectAccessible(page);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plantão");
  await expect(dialog).toBeHidden();

  await page.goto(`/catalog/${project.slug}`);
  await page
    .getByRole("region", { name: "Documentação" })
    .getByRole("link", { name: "Plantão" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plantão");
  const remove = page.getByRole("button", { name: "Excluir" });
  await remove.click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(remove).toBeFocused();
  await remove.click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Excluir documento" })
    .click();
  await expect(page).toHaveURL("/documentation");
  await expect(page.getByText("Plantão foi excluído")).toBeVisible();
  expect(errors).toEqual([]);
});

test("search is usable on a phone and tells when nothing matches", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/overview");
  await page.getByRole("button", { name: "Pesquisar" }).click();
  const dialog = page.getByRole("dialog", { name: "Pesquisar no Poke" });
  await expect(dialog.getByRole("status")).toContainText("2 letras");
  await dialog.getByRole("searchbox").fill("zzzz");
  await expect(dialog.getByRole("status")).toHaveText(
    'Nada encontrado para "zzzz".',
  );
  await expectAccessible(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Pesquisar" })).toBeFocused();
});

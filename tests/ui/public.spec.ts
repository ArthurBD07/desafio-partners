import { test, expect } from "@playwright/test";
test("página inicial e login sem simulação de acesso", async ({
  page,
}, testInfo) => {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto("/");
  await expect(page).toHaveURL(/\/entrar$/);
  await expect(
    page.getByRole("heading", { name: "Entrar na central" }),
  ).toBeVisible();
  await expect(page.getByText("Configuração necessária")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Entrar no sistema" }),
  ).toBeDisabled();
  await expect(page.getByLabel("E-mail")).toBeVisible();
  await expect(page.getByLabel("Senha")).toBeVisible();
  await page.getByLabel("E-mail").focus();
  await page.keyboard.type("arthur@example.org");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Senha")).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(erros).toEqual([]);
  await page.screenshot({
    path: testInfo.outputPath("entrada.png"),
    fullPage: true,
  });
});
test("rotas protegidas não revelam dados sem configuração e sessão", async ({
  page,
}) => {
  for (const rota of [
    "/sistema",
    "/sistema/nova",
    "/sistema/painel",
    "/sistema/pautas/10000000-0000-4000-8000-000000000001",
  ]) {
    await page.goto(rota);
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(page.getByText("Configuração necessária")).toBeVisible();
  }
});

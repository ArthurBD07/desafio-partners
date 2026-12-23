import { test, expect } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { ListaPautas, Historico } from "../../components/pautas";
import { Marca } from "../../components/icones";
import { PesquisaPautas } from "../../components/pesquisa-pautas";
import type { Evento, Pauta } from "../../models/tipos";

// Renderização visual isolada dos componentes reais. Não é login ou integração simulada.
test("lista e histórico em viewport desktop/celular com fixtures identificadas", async ({
  page,
}, testInfo) => {
  const fixture = {
    id: "10000000-0000-4000-8000-000000000001",
    secretaria_id: "s",
    titulo: "Campanha de vacinação nas unidades municipais",
    tipo: "evento",
    data_evento: "2026-12-30",
    enviada_em: "2026-12-01T12:00:00Z",
    fila_vence_em: "2026-12-03",
  };
  const pautas = [
    "enviada",
    "devolvida",
    "em_producao",
    "publicada",
    "arquivada",
  ].map((status, i) => ({
    ...fixture,
    id: `10000000-0000-4000-8000-00000000000${i + 1}`,
    status,
  })) as Pauta[];
  const eventos = [
    {
      id: "e",
      pauta_id: fixture.id,
      autor_id: "editor",
      autor_nome: "Editor Fictício",
      tipo: "arquivamento",
      texto:
        "Evento cancelado pela secretaria. O motivo permanece acessível ao jornalista atribuído.",
      ocorrido_em: "2026-12-04T12:00:00Z",
      status_anterior: "em_producao",
      status_novo: "arquivada",
      detalhes: {},
    },
  ] as Evento[];
  const css = readFileSync("app/globals.css", "utf8")
    .replace(/@import[^;]+;/g, "")
    .replace(/@theme\s*\{[^}]*\}/g, "");
  const markup = renderToStaticMarkup(
    createElement(
      "div",
      { className: "sistema-shell" },
      createElement(
        "aside",
        { className: "lateral" },
        createElement(Marca, { compacta: true }),
        createElement("p", { className: "grupo-nav" }, "ÁREA DE TRABALHO"),
        createElement(
          "nav",
          { "aria-label": "Principal" },
          createElement(
            "a",
            { href: "/sistema", "aria-current": "page" },
            "Fila de pautas",
          ),
          createElement("a", { href: "/sistema/nova" }, "Nova pauta"),
        ),
        createElement(
          "div",
          { className: "lateral-info" },
          "Fixtures de teste · sem sessão real",
        ),
      ),
      createElement(
        "div",
        { className: "area-trabalho" },
        createElement(
          "header",
          { className: "cabecalho" },
          createElement(
            "span",
            { className: "contexto-cabecalho" },
            "Secretaria de Comunicação / Gestão de pautas",
          ),
          createElement("span", { className: "usuario" }, "Editor Fictício"),
        ),
        createElement(
          "main",
          { className: "corpo", id: "conteudo", style: { paddingTop: 32 } },
          createElement(
            "div",
            { className: "titulo-pagina" },
            createElement(
              "div",
              null,
              createElement(
                "p",
                { className: "sobretitulo" },
                "ACOMPANHAMENTO EDITORIAL",
              ),
              createElement("h1", null, "Fila de pautas"),
              createElement(
                "p",
                { className: "ajuda" },
                "Fixtures fictícias de teste — sem sessão e sem integração com Supabase.",
              ),
            ),
            createElement(
              "a",
              { className: "botao", href: "/sistema/nova" },
              "+ Nova pauta",
            ),
          ),
          createElement(
            "section",
            { className: "painel-lista" },
            createElement(PesquisaPautas, { filtros: { q: "", status: "" } }),
            createElement(
              "div",
              { className: "lista-contexto" },
              "5 pautas de teste",
            ),
            createElement(ListaPautas, {
              pautas,
              secretarias: [{ id: "s", nome: "Saúde" }],
              hoje: "2026-12-21",
            }),
          ),
          createElement(
            "section",
            { className: "cartao", style: { marginTop: 24 } },
            createElement("h2", null, "Histórico da pauta"),
            createElement(Historico, { eventos }),
          ),
        ),
        createElement(
          "footer",
          { className: "rodape-sistema" },
          "Verificação visual de componentes — dados fictícios",
        ),
      ),
    ),
  );
  await page.setContent(
    `<!doctype html><html lang="pt-BR"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${markup}</body></html>`,
  );
  await expect(
    page.getByText("Aguardando secretaria — prazo pausado"),
  ).toBeVisible();
  await expect(page.getByText(/Atrasada — venceu em/)).toBeVisible();
  await expect(
    page.getByText(/Evento cancelado pela secretaria/),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("componentes.png"),
    fullPage: true,
  });
});

test("pesquisa acessível e mensagem de resultado vazio", async ({ page }) => {
  const css = readFileSync("app/globals.css", "utf8")
    .replace(/@import[^;]+;/g, "")
    .replace(/@theme\s*\{[^}]*\}/g, "");
  const markup = renderToStaticMarkup(
    createElement(
      "main",
      { className: "corpo" },
      createElement("h1", null, "Pesquisa — fixture de interface"),
      createElement(
        "section",
        { className: "painel-lista" },
        createElement(PesquisaPautas, {
          filtros: { q: "vacinação", status: "publicada" },
        }),
        createElement(ListaPautas, {
          pautas: [],
          secretarias: [],
          hoje: "2026-12-22",
          filtrando: true,
        }),
      ),
    ),
  );
  await page.setContent(
    `<!doctype html><html lang="pt-BR"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${markup}</body></html>`,
  );
  await expect(
    page.getByRole("searchbox", { name: "Pesquisar pautas" }),
  ).toHaveValue("vacinação");
  await expect(
    page.getByRole("combobox", { name: "Situação da pauta" }),
  ).toHaveValue("publicada");
  await expect(page.getByRole("button", { name: "Pesquisar" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Nenhuma pauta encontrada" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Limpar" })).toHaveAttribute(
    "href",
    "/sistema",
  );
  await page.getByRole("searchbox").focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("combobox")).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

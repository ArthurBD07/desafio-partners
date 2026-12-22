import { test, expect } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { ListaPautas, Historico } from "../../components/pautas";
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
      "main",
      { className: "corpo" },
      createElement("h1", null, "Teste visual de componentes"),
      createElement(
        "p",
        { className: "alerta" },
        "Fixtures fictícias de teste — sem sessão e sem integração com Supabase.",
      ),
      createElement(ListaPautas, {
        pautas,
        secretarias: [{ id: "s", nome: "Saúde" }],
        hoje: "2026-12-21",
      }),
      createElement(
        "section",
        { className: "cartao" },
        createElement("h2", null, "Histórico"),
        createElement(Historico, { eventos }),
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

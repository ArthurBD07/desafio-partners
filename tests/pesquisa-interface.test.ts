// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { createElement } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { PesquisaPautas } from "../components/pesquisa-pautas";
import { ListaPautas } from "../components/pautas";

afterEach(cleanup);
it("expõe pesquisa e situação com rótulos e mantém os filtros da URL", () => {
  render(
    createElement(PesquisaPautas, {
      filtros: { q: "vacinação", status: "publicada" },
    }),
  );
  expect(screen.getByRole("search")).toHaveAttribute("method", "get");
  expect(screen.getByRole("search")).toHaveAttribute("action", "/sistema");
  expect(
    screen.getByRole("searchbox", { name: "Pesquisar pautas" }),
  ).toHaveValue("vacinação");
  expect(
    screen.getByRole("combobox", { name: "Situação da pauta" }),
  ).toHaveValue("publicada");
  expect(screen.getByRole("button", { name: "Pesquisar" })).toBeEnabled();
  expect(screen.getByRole("link", { name: "Limpar" })).toHaveAttribute(
    "href",
    "/sistema",
  );
});
it("limpar os parâmetros limpa também campos que foram editados", async () => {
  const user = userEvent.setup();
  const { rerender } = render(
    createElement(PesquisaPautas, {
      filtros: { q: "vacinação", status: "publicada" },
    }),
  );
  await user.type(screen.getByRole("searchbox"), " unidade");
  rerender(createElement(PesquisaPautas, { filtros: { q: "", status: "" } }));
  expect(screen.getByRole("searchbox")).toHaveValue("");
  expect(screen.getByRole("combobox")).toHaveValue("");
  expect(
    screen.queryByRole("link", { name: "Limpar" }),
  ).not.toBeInTheDocument();
});
it("distingue pesquisa sem resultado de um perfil ainda sem pautas", () => {
  const { rerender } = render(
    createElement(ListaPautas, {
      pautas: [],
      secretarias: [],
      hoje: "2026-12-22",
      filtrando: true,
    }),
  );
  expect(
    screen.getByRole("heading", { name: "Nenhuma pauta encontrada" }),
  ).toBeVisible();
  rerender(
    createElement(ListaPautas, {
      pautas: [],
      secretarias: [],
      hoje: "2026-12-22",
    }),
  );
  expect(
    screen.getByRole("heading", { name: "Nenhuma pauta por aqui" }),
  ).toBeVisible();
});

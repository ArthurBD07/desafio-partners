// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { createElement } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
vi.mock("@/controllers/acoes", () => ({
  sair: vi.fn(async () => ({ erro: "Falha ao sair." })),
  salvarPauta: vi.fn(async () => ({
    erro: "Evento sem antecedência: informe justificativa.",
  })),
  decidir: vi.fn(async () => ({ erro: "A pauta já foi atualizada." })),
  entrar: vi.fn(async () => ({ erro: "Credenciais inválidas." })),
}));
import { FormPauta, FormDecisao } from "../components/formularios";
import type { Pauta } from "../models/tipos";
afterEach(cleanup);
it("mantém briefing preenchido após erro do servidor e exige revisão antes de enviar", async () => {
  const user = userEvent.setup();
  render(createElement(FormPauta, { secretarias: [], editor: false }));
  await user.type(screen.getByLabelText(/^Título/), "Pauta municipal");
  await user.type(
    screen.getByLabelText(/^Descrição/),
    "Informações completas para o atendimento.",
  );
  await user.type(screen.getByLabelText(/^Porta-voz/), "Maria");
  await user.type(screen.getByLabelText(/^Telefone/), "11999991234");
  await user.click(screen.getByRole("button", { name: "Revisar dados" }));
  await user.click(screen.getByRole("button", { name: "Confirmar envio" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("justificativa");
  expect(screen.getByLabelText(/^Título/)).toHaveValue("Pauta municipal");
  expect(screen.getByLabelText(/^Descrição/)).toHaveValue(
    "Informações completas para o atendimento.",
  );
});
it("alterar um campo após a revisão exige revisar de novo", async () => {
  const user = userEvent.setup();
  render(createElement(FormPauta, { secretarias: [], editor: false }));
  for (const [campo, valor] of [
    [/^Título/, "Pauta"],
    [/^Descrição/, "Descrição"],
    [/^Porta-voz/, "Maria"],
    [/^Telefone/, "11999991234"],
  ] as const)
    await user.type(screen.getByLabelText(campo), valor);
  await user.click(screen.getByRole("button", { name: "Revisar dados" }));
  await user.type(screen.getByLabelText(/^Título/), " atualizada");
  expect(screen.getByRole("button", { name: "Revisar dados" })).toBeVisible();
});
it("preserva motivo diante de conflito de revisão", async () => {
  const user = userEvent.setup();
  render(
    createElement(FormDecisao, {
      pauta: {
        id: "10000000-0000-4000-8000-000000000001",
        revisao: 1,
      } as Pauta,
      acao: "arquivamento",
    }),
  );
  await user.type(
    screen.getByLabelText("Motivo do arquivamento"),
    "Evento cancelado.",
  );
  await user.click(screen.getByRole("button", { name: "Arquivar pauta" }));
  await user.click(
    screen.getByRole("button", { name: "Confirmar: Arquivar pauta" }),
  );
  expect(await screen.findByRole("alert")).toHaveTextContent("atualizada");
  expect(screen.getByLabelText("Motivo do arquivamento")).toHaveValue(
    "Evento cancelado.",
  );
});

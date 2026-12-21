import { expect, it } from "vitest";
import { briefingSchema, linkSchema, telefone } from "../models/validacao";
const dados = {
  titulo: "Nova pauta",
  descricao: "Informações completas.",
  porta_voz: "Maria",
  telefone: "(11) 99999-1234",
  tipo: "informacao",
};
it.each(["123", "[telefone]", "(00) 99999-1234", "1199999123456789"])(
  "recusa telefone %s",
  (v) => {
    expect(telefone.safeParse(v).success).toBe(false);
  },
);
it.each(["(11) 99999-1234", "1133334444", "+55 (21) 98888-1234"])(
  "aceita telefone %s",
  (v) => {
    expect(telefone.safeParse(v).success).toBe(true);
  },
);
it.each([
  "javascript:alert(1)",
  "https://nome:senha@example.org",
  "texto",
  "[link]",
])("recusa link %s", (v) => {
  expect(linkSchema.safeParse(v).success).toBe(false);
});
it("evento exige data real e local", () => {
  expect(
    briefingSchema.safeParse({
      ...dados,
      tipo: "evento",
      data_evento: "2026-02-30",
      local_evento: "Local",
    }).success,
  ).toBe(false);
  expect(
    briefingSchema.safeParse({
      ...dados,
      tipo: "evento",
      data_evento: "2026-12-21",
      local_evento: "",
    }).success,
  ).toBe(false);
});
it("recusa marcador no briefing", () => {
  expect(
    briefingSchema.safeParse({
      ...dados,
      descricao: "Ligue para [responsável]",
    }).success,
  ).toBe(false);
});

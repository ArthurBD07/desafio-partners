import { describe, expect, it } from "vitest";
import { lerFiltros, pesquisarPautas } from "../models/pesquisa";
import type { Pauta, Secretaria } from "../models/tipos";

const secretarias: Secretaria[] = [
  { id: "saude", nome: "Saúde" },
  { id: "obras", nome: "Obras" },
];
const pautas = [
  {
    id: "1",
    secretaria_id: "saude",
    titulo: "Campanha de vacinação",
    descricao: "Atendimento nas unidades do Centro.",
    status: "enviada",
  },
  {
    id: "2",
    secretaria_id: "obras",
    titulo: "Manutenção de vias",
    descricao: "Recuperação da rua das Flores.",
    status: "publicada",
  },
  {
    id: "3",
    secretaria_id: "saude",
    titulo: "Orientação às famílias",
    descricao: "Informações para moradores do bairro Norte.",
    status: "devolvida",
  },
] as Pauta[];
const ids = (q: string, status = "", entrada = pautas) =>
  pesquisarPautas(entrada, secretarias, { q, status }).map((p) => p.id);

describe("Pesquisa nas pautas autorizadas", () => {
  it("localiza título ignorando acentos e maiúsculas", () => {
    expect(ids("VACINACAO")).toEqual(["1"]);
  });
  it("localiza informação no briefing", () => {
    expect(ids("rua das flores")).toEqual(["2"]);
  });
  it("localiza pelo nome da secretaria", () => {
    expect(ids("saude")).toEqual(["1", "3"]);
  });
  it("combina palavras distribuídas entre título, descrição e secretaria", () => {
    expect(ids("centro saúde vacinação")).toEqual(["1"]);
  });
  it("exige todas as palavras, sem depender da ordem", () => {
    expect(ids("flores obras")).toEqual(["2"]);
    expect(ids("flores saúde")).toEqual([]);
  });
  it("combina termo com situação", () => {
    expect(ids("saúde", "devolvida")).toEqual(["3"]);
    expect(ids("saúde", "publicada")).toEqual([]);
  });
  it("permite filtrar apenas pela situação", () => {
    expect(ids("", "enviada")).toEqual(["1"]);
  });
  it("pesquisa vazia mantém a ordem da fila recebida", () => {
    expect(ids("   ")).toEqual(["1", "2", "3"]);
  });
  it("não amplia o conjunto autorizado recebido do banco", () => {
    const apenasSaude = pautas.filter((p) => p.secretaria_id === "saude");
    expect(ids("obras", "", apenasSaude)).toEqual([]);
    expect(ids("", "", apenasSaude)).toEqual(["1", "3"]);
  });
  it("trata caracteres especiais como texto, sem SQL, regex ou HTML", () => {
    expect(ids("%' OR 1=1 --")).toEqual([]);
    expect(ids(".*")).toEqual([]);
    expect(ids("<script>")).toEqual([]);
  });
  it("normaliza espaços e não modifica os dados de entrada", () => {
    const original = structuredClone(pautas);
    expect(ids("  RUA    FLORES  ")).toEqual(["2"]);
    expect(pautas).toEqual(original);
  });
});
describe("Parâmetros de pesquisa da URL", () => {
  it("descarta situação inválida e parâmetros repetidos", () => {
    expect(lerFiltros({ status: "admin", q: ["a", "b"] })).toEqual({
      q: "",
      status: "",
    });
  });
  it("limita o termo sem alterar seu conteúdo para exibição", () => {
    expect(lerFiltros({ q: `  ${"á".repeat(201)} ` }).q).toHaveLength(200);
    expect(lerFiltros({ q: " Saúde ", status: "enviada" })).toEqual({
      q: "Saúde",
      status: "enviada",
    });
  });
});

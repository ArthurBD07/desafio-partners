import { expect, it } from "vitest";
import { indicadores, percentual } from "../models/indicadores";
import type { Pauta, Evento } from "../models/tipos";
function pauta(id: string, campos: Partial<Pauta> = {}): Pauta {
  return {
    id,
    secretaria_id: "s",
    autor_id: "a",
    calendario_id: "c",
    revisao: 1,
    titulo: "Pauta",
    descricao: "Texto",
    porta_voz: "Maria",
    telefone: "11999991234",
    tipo: "informacao",
    data_evento: null,
    local_evento: null,
    justificativa: null,
    canal: "sistema",
    status: "enviada",
    jornalista_id: null,
    link_publicacao: null,
    enviada_em: "2026-12-01T12:00:00Z",
    fila_vence_em: "2026-12-03",
    primeira_resposta_vence_em: "2026-12-03",
    primeira_resposta_em: null,
    primeira_resposta_no_prazo: null,
    aprovada_em: null,
    arquivada_em: null,
    publicada_em: null,
    decisao_encerrada_em: null,
    dias_decisao: null,
    periodo_secom_iniciado_em: null,
    ...campos,
  };
}
it("denominador inclui vencida sem resposta e exclui quem ainda está no prazo", () => {
  const n = indicadores(
    [
      pauta("a", {
        primeira_resposta_em: "2026-12-02T12:00:00Z",
        primeira_resposta_no_prazo: true,
      }),
      pauta("b"),
      pauta("c", { primeira_resposta_vence_em: "2026-12-30" }),
    ],
    [],
    "2026-12",
    "2026-12-21",
  );
  expect(n.respostas).toEqual({ noPrazo: 1, total: 2, aguardando: 1 });
  expect(percentual(n.respostas)).toBe("50% — 1 de 2");
});
it("não soma atrasos, preserva os anteriores e ignora filtro no resumo global", () => {
  const ps = [
    pauta("a"),
    pauta("b", { enviada_em: "2026-11-01T12:00:00Z" }),
    pauta("c", { status: "devolvida", fila_vence_em: null }),
  ];
  const es = [
    { pauta_id: "a", detalhes: { periodo: { atrasado: true } } },
    { pauta_id: "c", detalhes: { periodo: { atrasado: true } } },
  ] as Evento[];
  const n = indicadores(ps, es, "2026-12", "2026-12-21");
  expect(n.atrasadas).toBe(1);
  expect(n.anteriores).toBe(2);
  expect(n.pendencias).toBe(2);
});
it("publicação e decisão pertencem aos seus próprios meses, incluindo tempo zero", () => {
  const n = indicadores(
    [
      pauta("a", {
        status: "publicada",
        enviada_em: "2026-11-01T12:00:00Z",
        publicada_em: "2026-12-03T12:00:00Z",
        decisao_encerrada_em: "2026-11-02T12:00:00Z",
        dias_decisao: 3,
      }),
      pauta("b", {
        status: "arquivada",
        decisao_encerrada_em: "2026-12-02T12:00:00Z",
        dias_decisao: 0,
      }),
      pauta("c", {
        status: "em_producao",
        decisao_encerrada_em: "2026-12-03T12:00:00Z",
        dias_decisao: 4,
      }),
    ],
    [],
    "2026-12",
    "2026-12-21",
  );
  expect(n.publicadas).toBe(1);
  expect(n.decisoes).toBe(2);
  expect(n.media).toBe(2);
});
it("não substitui a avaliação original por reavaliação operacional", () => {
  const es = [
    {
      pauta_id: "a",
      tipo: "envio",
      detalhes: { avaliacao: { no_prazo: true } },
    },
    {
      pauta_id: "a",
      tipo: "reenvio",
      detalhes: { avaliacao: { no_prazo: false } },
    },
  ] as Evento[];
  expect(
    indicadores([pauta("a", { tipo: "evento" })], es, "2026-12", "2026-12-21")
      .antecedencia,
  ).toEqual({ noPrazo: 1, total: 1 });
});
it("ausência de casos não vira zero percentual ou média zero", () => {
  const n = indicadores([], [], "2026-12", "2026-12-21");
  expect(percentual(n.respostas)).toBe("Sem casos aplicáveis");
  expect(n.media).toBeNull();
  expect(n.pendencias).toBe(0);
});

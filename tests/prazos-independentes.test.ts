import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { bancoTeste } from "./banco";
import dados from "./fixtures/prazos-independentes.json";
import {
  acumulado,
  antecedencia,
  atrasada,
  dataLocal,
  prazoReenvio,
  vencimento,
  type Calendario,
  type Periodo,
} from "../models/prazos";

type Entrada = {
  inicio: string;
  fim: string;
  quantidade: number;
  incluir_fim: boolean;
  periodos: Periodo[];
  acumulado: number;
  instante: string;
  vence: string | null;
};
type Caso = {
  id: string;
  operacao: string;
  entrada: Partial<Entrada>;
  esperado?: string | number | boolean;
  erro?: string;
};
const casos: Caso[] = dados.casos;
const calendario: Calendario = dados.calendario;
let db: PGlite;
let calendarioId: string;

beforeAll(async () => {
  db = await bancoTeste();
  calendarioId = (await db.query<{ id: string }>("select id from calendarios"))
    .rows[0].id;
});
afterAll(async () => {
  await db?.close();
});

it("calendário do SQL corresponde ao conjunto independente de feriados", async () => {
  const feriados = (
    await db.query<{ data: string }>(
      "select data::text from feriados where calendario_id=$1 order by data",
      [calendarioId],
    )
  ).rows.map((r) => r.data);
  expect(feriados).toEqual([...calendario.feriados].sort());
});

function typescript(caso: Caso) {
  const e = caso.entrada as Entrada;
  switch (caso.operacao) {
    case "somar_uteis":
      return vencimento(e.inicio, e.quantidade, calendario);
    case "contar_uteis":
      return e.incluir_fim
        ? acumulado([{ inicio: e.inicio, fim: e.fim }], calendario)
        : antecedencia(e.inicio, e.fim, calendario);
    case "acumulado":
      return acumulado(e.periodos, calendario);
    case "reenvio":
      return prazoReenvio(e.inicio, e.acumulado, calendario);
    case "data_local":
      return dataLocal(e.instante);
    case "atrasada":
      return atrasada(e.vence, dataLocal(e.instante));
    default:
      throw new Error(`Operação não mapeada: ${caso.operacao}`);
  }
}

async function postgres(caso: Caso) {
  const e = caso.entrada as Entrada;
  let sql: string;
  let parametros: unknown[];
  switch (caso.operacao) {
    case "somar_uteis":
      sql = "select prazo_vencimento($1,$2,$3)::text v";
      parametros = [calendarioId, e.inicio, e.quantidade];
      break;
    case "contar_uteis":
      sql = e.incluir_fim
        ? "select prazo_acumulado($1,$2::jsonb) v"
        : "select prazo_antecedencia($1,$2,$3) v";
      parametros = e.incluir_fim
        ? [calendarioId, JSON.stringify([{ inicio: e.inicio, fim: e.fim }])]
        : [calendarioId, e.inicio, e.fim];
      break;
    case "acumulado":
      sql = "select prazo_acumulado($1,$2::jsonb) v";
      parametros = [calendarioId, JSON.stringify(e.periodos)];
      break;
    case "reenvio":
      sql = "select prazo_vencimento($1,$2,greatest(1,2-$3::int))::text v";
      parametros = [calendarioId, e.inicio, e.acumulado];
      break;
    case "data_local":
      sql =
        "select ($1::timestamptz at time zone 'America/Sao_Paulo')::date::text v";
      parametros = [e.instante];
      break;
    case "atrasada":
      sql =
        "select coalesce($1::date < ($2::timestamptz at time zone 'America/Sao_Paulo')::date,false) v";
      parametros = [e.vence, e.instante];
      break;
    default:
      throw new Error(`Operação não mapeada: ${caso.operacao}`);
  }
  return (await db.query<{ v: string | number | boolean }>(sql, parametros))
    .rows[0].v;
}

// Resultados preparados e conferidos em Python antes de ler esta implementação.
// O adaptador só chama funções reais, sem derivar o esperado do código testado.
describe("50 critérios independentes — TypeScript", () => {
  it.each(casos)("$id", (caso) => {
    if (caso.erro) {
      expect(caso.erro).toBe("COBERTURA");
      expect(() => typescript(caso)).toThrow(/cobertura/i);
    } else {
      expect(typescript(caso)).toBe(caso.esperado);
    }
  });
});

describe("50 critérios independentes — SQL de produção em PostgreSQL embarcado", () => {
  it.each(casos)("$id", async (caso) => {
    if (caso.erro) {
      expect(caso.erro).toBe("COBERTURA");
      await expect(postgres(caso)).rejects.toThrow(/cobertura/i);
    } else {
      expect(await postgres(caso)).toBe(caso.esperado);
    }
  });
});

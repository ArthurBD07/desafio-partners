import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { bancoTeste } from "./banco";
import {
  acumulado,
  antecedencia,
  dataLocal,
  prazoReenvio,
  vencimento,
  type Calendario,
} from "../models/prazos";

let db: PGlite;
let calendario: Calendario;
let id: string;
beforeAll(async () => {
  db = await bancoTeste();
  const c = (
    await db.query<{ id: string; ano_inicial: number; ano_final: number }>(
      "select * from calendarios",
    )
  ).rows[0];
  id = c.id;
  calendario = {
    ...c,
    feriados: (
      await db.query<{ data: string }>("select data::text from feriados")
    ).rows.map((x) => x.data),
  };
});
afterAll(async () => {
  await db?.close();
});
describe("Mesmos casos TypeScript e PostgreSQL", () => {
  it.each([
    ["2026-12-21", 2, "2026-12-23"],
    ["2026-12-24", 2, "2026-12-29"],
    ["2026-09-11", 2, "2026-09-16"],
    ["2026-12-22", 1, "2026-12-23"],
    ["2026-12-23", 1, "2026-12-24"],
    ["2026-12-29", 1, "2026-12-30"],
    ["2026-12-31", 2, "2027-01-05"],
    ["2026-12-26", 1, "2026-12-28"],
    ["2027-03-25", 1, "2027-03-29"],
    ["2026-02-16", 1, "2026-02-17"],
    ["2026-06-03", 1, "2026-06-04"],
  ])("vencimento de %s + %s", async (inicio, dias, fim) => {
    expect(vencimento(String(inicio), Number(dias), calendario)).toBe(fim);
    expect(
      (
        await db.query<{ v: string }>(
          "select prazo_vencimento($1,$2,$3)::text v",
          [id, inicio, dias],
        )
      ).rows[0].v,
    ).toBe(fim);
  });
  it.each([
    [
      [
        { inicio: "2026-12-21", fim: "2026-12-22" },
        { inicio: "2026-12-23", fim: "2026-12-24" },
      ],
      2,
    ],
    [
      [
        { inicio: "2026-12-21", fim: "2026-12-22" },
        { inicio: "2026-12-22", fim: "2026-12-23" },
      ],
      2,
    ],
    [[{ inicio: "2026-12-21", fim: "2026-12-21" }], 0],
    [
      [
        { inicio: "2026-12-21", fim: "2026-12-24" },
        { inicio: "2026-12-29", fim: "2026-12-30" },
      ],
      4,
    ],
    [[{ inicio: "2026-12-21", fim: "2026-12-22" }], 1],
    [[{ inicio: "2026-12-21", fim: "2026-12-23" }], 2],
    [
      [
        { inicio: "2026-12-21", fim: "2026-12-23" },
        { inicio: "2026-12-21", fim: "2026-12-23" },
      ],
      2,
    ],
  ] as const)("acumulado %#", async (periodos, total) => {
    expect(acumulado([...periodos], calendario)).toBe(total);
    expect(
      (
        await db.query<{ v: number }>(
          "select prazo_acumulado($1,$2::jsonb) v",
          [id, JSON.stringify(periodos)],
        )
      ).rows[0].v,
    ).toBe(total);
  });
  it.each([
    ["2026-12-01", "2026-12-10", 6],
    ["2026-12-03", "2026-12-09", 3],
  ])("antecedência %s → %s", async (a, b, n) => {
    expect(antecedencia(String(a), String(b), calendario)).toBe(n);
    expect(
      (
        await db.query<{ v: number }>("select prazo_antecedencia($1,$2,$3) v", [
          id,
          a,
          b,
        ])
      ).rows[0].v,
    ).toBe(n);
  });
  it("concede mínimo a pauta atrasada sem zerar acumulado", () => {
    expect(prazoReenvio("2026-12-29", 3, calendario)).toBe("2026-12-30");
  });
  it("respeita meia-noite de São Paulo", () => {
    expect(dataLocal("2026-12-24T02:59:59Z")).toBe("2026-12-23");
    expect(dataLocal("2026-12-24T03:00:00Z")).toBe("2026-12-24");
  });
  it("recusa cobertura incompleta em ambas as implementações", async () => {
    expect(() => vencimento("2027-12-31", 2, calendario)).toThrow("cobertura");
    await expect(
      db.query("select prazo_vencimento($1,'2027-12-31',2)", [id]),
    ).rejects.toThrow("cobertura");
  });
});

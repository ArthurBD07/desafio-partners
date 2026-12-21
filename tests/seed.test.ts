import { expect, it } from "vitest";
import { bancoTeste } from "./banco";
import { readFileSync } from "node:fs";
it("seed cria 60 pautas, 12 secretarias/todos status e reenvios sem duplicar execução", async () => {
  const db = await bancoTeste();
  try {
    for (const email of ["editor", "jornalista", "gestor", "saude", "obras"])
      await db.query("insert into auth.users values(gen_random_uuid(),$1)", [
        `${email}@demo.lagoaserena.test`,
      ]);
    await db.exec(readFileSync("supabase/004_perfis_demo.sql", "utf8"));
    await db.exec(readFileSync("supabase/005_seed_demo.sql", "utf8"));
    expect(
      (await db.query<{ n: number }>("select count(*)::int n from pautas"))
        .rows[0].n,
    ).toBe(60);
    expect(
      (
        await db.query<{ status: string }>("select distinct status from pautas")
      ).rows
        .map((p) => p.status)
        .sort(),
    ).toEqual([
      "arquivada",
      "devolvida",
      "em_producao",
      "enviada",
      "publicada",
    ]);
    expect(
      (
        await db.query<{ n: number }>(
          "select count(*)::int n from eventos_pauta where tipo='reenvio'",
        )
      ).rows[0].n,
    ).toBeGreaterThan(0);
    expect(
      (
        await db.query<{ n: number }>(
          "select count(distinct secretaria_id)::int n from pautas",
        )
      ).rows[0].n,
    ).toBe(12);
    await expect(
      db.exec(readFileSync("supabase/005_seed_demo.sql", "utf8")),
    ).rejects.toThrow("já executado");
  } finally {
    await db.close();
  }
});

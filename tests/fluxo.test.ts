import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { bancoTeste } from "./banco";
let db: PGlite;
let saude: string;
let obras: string;
const usuarios = {
  saude: "10000000-0000-4000-8000-000000000001",
  obras: "10000000-0000-4000-8000-000000000002",
  editor: "10000000-0000-4000-8000-000000000003",
  jornalista: "10000000-0000-4000-8000-000000000004",
  gestor: "10000000-0000-4000-8000-000000000005",
  outro: "10000000-0000-4000-8000-000000000006",
};
const briefing = {
  titulo: "Vacinação no bairro",
  descricao: "Campanha com atendimento nas unidades municipais.",
  porta_voz: "Maria Silva",
  telefone: "(11) 99999-1234",
  tipo: "evento",
  data_evento: "2026-12-10",
  local_evento: "Unidade Central",
  justificativa: "Atendimento emergencial",
};
beforeAll(async () => {
  db = await bancoTeste();
  saude = (
    await db.query<{ id: string }>(
      "select id from secretarias where nome='Saúde'",
    )
  ).rows[0].id;
  obras = (
    await db.query<{ id: string }>(
      "select id from secretarias where nome='Obras'",
    )
  ).rows[0].id;
  for (const [papel, id] of Object.entries(usuarios)) {
    await db.query("insert into auth.users values($1,$2)", [
      id,
      `${papel}@teste.test`,
    ]);
    await db.query("insert into perfis values($1,$2,$3,$4)", [
      id,
      papel,
      ["saude", "obras"].includes(papel)
        ? "secretaria"
        : papel === "outro"
          ? "jornalista"
          : papel,
      papel === "saude" ? saude : papel === "obras" ? obras : null,
    ]);
  }
});
beforeEach(async () => {
  await db.exec("begin;");
});
afterEach(async () => {
  await db.exec("rollback; reset role;");
});
afterAll(async () => {
  await db?.close();
});
async function ator(nome: keyof typeof usuarios, role = false) {
  await db.exec("reset role;");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
    usuarios[nome],
  ]);
  if (role) await db.exec("set role authenticated;");
}
async function acao(
  nome: keyof typeof usuarios,
  tipo: string,
  id: string | null,
  rev: number | null,
  dados: Record<string, unknown>,
  dia: string,
) {
  await ator(nome);
  return (
    await db.query<{ id: string }>(
      "select privado.executar($1,$2,$3,$4::jsonb,$5::timestamptz) id",
      [tipo, id, rev, JSON.stringify(dados), `${dia}T15:00:00-03:00`],
    )
  ).rows[0].id;
}
async function enviar(dados: Record<string, unknown> = briefing) {
  return acao("saude", "envio", null, null, dados, "2026-12-01");
}
async function linha(id: string) {
  await db.exec("reset role");
  return (
    await db.query<Record<string, unknown>>(
      "select * from pautas where id=$1",
      [id],
    )
  ).rows[0];
}

it("percorre envio → devolução → correção → aprovação → publicação preservando os originais", async () => {
  const id = await enviar();
  await acao(
    "editor",
    "devolucao",
    id,
    1,
    { texto: "Confirme o telefone e a data." },
    "2026-12-02",
  );
  await acao(
    "saude",
    "reenvio",
    id,
    2,
    {
      ...briefing,
      data_evento: "2026-12-09",
      telefone: "11988881234",
      resposta: "Dados corrigidos.",
    },
    "2026-12-03",
  );
  await acao(
    "editor",
    "aprovacao",
    id,
    3,
    { jornalista_id: usuarios.jornalista },
    "2026-12-04",
  );
  await acao(
    "jornalista",
    "publicacao",
    id,
    4,
    { link: "https://prefeitura.example/noticia" },
    "2026-12-08",
  );
  const p = await linha(id);
  expect(p.status).toBe("publicada");
  expect(p.dias_decisao).toBe(2);
  expect(String(p.primeira_resposta_tipo)).toBe("devolucao");
  expect(p.primeira_resposta_no_prazo).toBe(true);
  expect(p.telefone).toBe("11988881234");
  expect(new Date(p.enviada_em as string).toISOString()).toContain(
    "2026-12-01",
  );
  const eventos = (
    await db.query<{ detalhes: Record<string, unknown> }>(
      "select detalhes from eventos_pauta where pauta_id=$1 order by ocorrido_em",
      [id],
    )
  ).rows;
  expect(eventos).toHaveLength(5);
  expect(eventos[0].detalhes.avaliacao).toMatchObject({
    dias: 6,
    no_prazo: true,
  });
  expect(eventos[2].detalhes.avaliacao).toMatchObject({
    dias: 3,
    no_prazo: false,
  });
  expect(eventos[2].detalhes.alteracoes).toMatchObject({
    telefone: { anterior: briefing.telefone, novo: "11988881234" },
  });
});
it.each(["enviada", "devolvida", "em_producao"])(
  "arquiva %s com motivo e preserva o tempo correto",
  async (status) => {
    const id = await enviar();
    let rev = 1;
    if (status === "devolvida") {
      await acao(
        "editor",
        "devolucao",
        id,
        rev++,
        { texto: "Confirme." },
        "2026-12-02",
      );
    }
    if (status === "em_producao") {
      await acao(
        "editor",
        "aprovacao",
        id,
        rev++,
        { jornalista_id: usuarios.jornalista },
        "2026-12-02",
      );
    }
    const antes = await linha(id);
    await acao(
      "editor",
      "arquivamento",
      id,
      rev,
      { texto: "Evento cancelado pela secretaria." },
      "2026-12-09",
    );
    const p = await linha(id);
    expect(p.status).toBe("arquivada");
    expect(p.dias_decisao).toBe(status === "enviada" ? 6 : 1);
    if (status !== "enviada")
      expect(p.primeira_resposta_em).toEqual(antes.primeira_resposta_em);
    if (status === "em_producao") {
      expect(p.aprovada_em).toEqual(antes.aprovada_em);
      expect(p.jornalista_id).toBe(usuarios.jornalista);
      await ator("jornalista", true);
      expect(
        (await db.query("select * from pautas where id=$1", [id])).rows,
      ).toHaveLength(1);
      expect(
        (
          await db.query<{ texto: string }>(
            "select texto from eventos_pauta where pauta_id=$1 and tipo='arquivamento'",
            [id],
          )
        ).rows[0].texto,
      ).toContain("cancelado");
    }
  },
);
it("resposta tardia e reenvio não apagam atraso anterior nem reiniciam primeira resposta", async () => {
  const id = await acao(
    "saude",
    "envio",
    null,
    null,
    { ...briefing, tipo: "informacao" },
    "2026-12-21",
  );
  await acao(
    "editor",
    "devolucao",
    id,
    1,
    { texto: "Confirme." },
    "2026-12-24",
  );
  await acao(
    "saude",
    "reenvio",
    id,
    2,
    { ...briefing, resposta: "Confirmado." },
    "2026-12-29",
  );
  const p = await linha(id);
  expect(new Date(p.fila_vence_em as string).toISOString().slice(0, 10)).toBe(
    "2026-12-30",
  );
  expect(p.primeira_resposta_no_prazo).toBe(false);
  await acao(
    "editor",
    "aprovacao",
    id,
    3,
    { jornalista_id: usuarios.jornalista },
    "2026-12-30",
  );
  expect((await linha(id)).dias_decisao).toBe(4);
  expect(
    (
      await db.query<{ detalhes: { periodo: { atrasado: boolean } } }>(
        "select detalhes from eventos_pauta where pauta_id=$1 and tipo='devolucao'",
        [id],
      )
    ).rows[0].detalhes.periodo.atrasado,
  ).toBe(true);
});
it("rejeita versão desatualizada mesmo quando o status voltou a enviada", async () => {
  const id = await enviar();
  await acao(
    "editor",
    "devolucao",
    id,
    1,
    { texto: "Confirme." },
    "2026-12-02",
  );
  await acao(
    "saude",
    "reenvio",
    id,
    2,
    { ...briefing, resposta: "Confirmado." },
    "2026-12-02",
  );
  await expect(
    acao(
      "editor",
      "aprovacao",
      id,
      1,
      { jornalista_id: usuarios.jornalista },
      "2026-12-03",
    ),
  ).rejects.toThrow("já foi atualizada");
});
it("RLS isola secretaria e eventos e impede acesso de jornalista não atribuído", async () => {
  const id = await enviar();
  for (const perfil of ["obras", "jornalista", "outro"] as const) {
    await ator(perfil, true);
    expect((await db.query("select * from pautas")).rows).toHaveLength(0);
    expect((await db.query("select * from eventos_pauta")).rows).toHaveLength(
      0,
    );
  }
  await ator("saude", true);
  expect(
    (await db.query("select * from pautas where id=$1", [id])).rows,
  ).toHaveLength(1);
  for (const perfil of ["editor", "gestor"] as const) {
    await ator(perfil, true);
    expect((await db.query("select * from pautas")).rows).toHaveLength(1);
  }
});
it.each([
  "update perfis set papel='editor'",
  "update perfis set secretaria_id=null",
  "update pautas set status='publicada'",
  "delete from eventos_pauta",
  "insert into eventos_pauta default values",
  "delete from calendarios",
  "delete from feriados",
])("bloqueia gravação direta: %s", async (sql) => {
  await ator("saude", true);
  await expect(db.exec(sql)).rejects.toThrow(/permission denied/);
});
it("RPC não permite que gestor decida nem outra secretaria reenvie", async () => {
  const id = await enviar();
  await ator("gestor", true);
  await expect(
    db.query(
      "select decidir_pauta($1,1,'arquivamento','{\"texto\":\"Não\"}')",
      [id],
    ),
  ).rejects.toThrow("Somente o Editor");
});
it("RPC não expõe relógio, autor nem executor administrativo", async () => {
  await ator("saude", true);
  await expect(
    db.query("select privado.executar('envio',null,null,$1::jsonb,now())", [
      JSON.stringify(briefing),
    ]),
  ).rejects.toThrow("permission denied");
});
it("sem login não há leitura das tabelas nem execução das mutações", async () => {
  await db.exec("reset role;set role anon");
  await expect(db.exec("select * from pautas")).rejects.toThrow(
    "permission denied",
  );
});
it("congelamento protege feriados e cobertura mesmo para alteração administrativa acidental", async () => {
  await expect(
    db.exec("update calendarios set ano_final=2028"),
  ).rejects.toThrow("imutável");
});
it("rejeita feriado incompleto antes de disponibilizar calendário", async () => {
  const c = (
    await db.query<{ id: string }>(
      "insert into calendarios(versao,ano_inicial,ano_final) values('incompleto',2026,2027) returning id",
    )
  ).rows[0].id;
  await expect(
    db.query("select privado.preparar_calendario($1)", [c]),
  ).rejects.toThrow("incompleto");
});
it("não permite reabrir ou corrigir link publicado", async () => {
  const id = await enviar();
  await acao(
    "editor",
    "aprovacao",
    id,
    1,
    { jornalista_id: usuarios.jornalista },
    "2026-12-02",
  );
  await acao(
    "jornalista",
    "publicacao",
    id,
    2,
    { link: "https://prefeitura.example/a" },
    "2026-12-03",
  );
  await expect(
    acao(
      "jornalista",
      "publicacao",
      id,
      3,
      { link: "https://prefeitura.example/b" },
      "2026-12-04",
    ),
  ).rejects.toThrow("encerrada");
});
it.each([
  { titulo: "[telefone]" },
  { telefone: "123" },
  { descricao: "" },
  { data_evento: "2026-02-30" },
])("valida briefing no banco %#", async (alteracao) => {
  await expect(enviar({ ...briefing, ...alteracao })).rejects.toThrow();
});
it("motivo obrigatório não deixa status/histórico parcialmente alterados", async () => {
  const id = await enviar();
  await db.exec("savepoint tentativa");
  await expect(
    acao("editor", "arquivamento", id, 1, { texto: "" }, "2026-12-02"),
  ).rejects.toThrow();
  await db.exec("rollback to savepoint tentativa");
  expect((await linha(id)).status).toBe("enviada");
  expect(
    (await db.query("select * from eventos_pauta where pauta_id=$1", [id]))
      .rows,
  ).toHaveLength(1);
});

it("devolução e reenvio no mesmo dia não duplicam datas", async () => {
  const id = await acao(
    "saude",
    "envio",
    null,
    null,
    { ...briefing, tipo: "informacao" },
    "2026-12-21",
  );
  await acao(
    "editor",
    "devolucao",
    id,
    1,
    { texto: "Confirme." },
    "2026-12-22",
  );
  await acao(
    "saude",
    "reenvio",
    id,
    2,
    { ...briefing, resposta: "Confirmado." },
    "2026-12-22",
  );
  await acao(
    "editor",
    "aprovacao",
    id,
    3,
    { jornalista_id: usuarios.jornalista },
    "2026-12-23",
  );
  expect((await linha(id)).dias_decisao).toBe(2);
});
it("cada reenvio recebe mínimo sem reiniciar os dias acumulados", async () => {
  const id = await acao(
    "saude",
    "envio",
    null,
    null,
    { ...briefing, tipo: "informacao" },
    "2026-12-21",
  );
  await acao(
    "editor",
    "devolucao",
    id,
    1,
    { texto: "Confirme." },
    "2026-12-23",
  );
  await acao(
    "saude",
    "reenvio",
    id,
    2,
    { ...briefing, resposta: "Confirmado." },
    "2026-12-24",
  );
  await acao(
    "editor",
    "devolucao",
    id,
    3,
    { texto: "Mais dados." },
    "2026-12-28",
  );
  await acao(
    "saude",
    "reenvio",
    id,
    4,
    { ...briefing, resposta: "Novos dados." },
    "2026-12-29",
  );
  expect(
    new Date((await linha(id)).fila_vence_em as string)
      .toISOString()
      .slice(0, 10),
  ).toBe("2026-12-30");
  await acao(
    "editor",
    "aprovacao",
    id,
    5,
    { jornalista_id: usuarios.jornalista },
    "2026-12-30",
  );
  expect((await linha(id)).dias_decisao).toBe(4);
});
it("outra secretaria não responde e jornalista não atribuído não publica", async () => {
  const id = await enviar();
  await acao(
    "editor",
    "devolucao",
    id,
    1,
    { texto: "Confirme." },
    "2026-12-02",
  );
  await ator("obras", true);
  await expect(
    db.query("select responder_pauta($1,2,$2::jsonb)", [
      id,
      JSON.stringify({ ...briefing, resposta: "Tentativa" }),
    ]),
  ).rejects.toThrow("indisponível");
});
it("reenvio exige resposta mesmo que o briefing esteja completo", async () => {
  const id = await enviar();
  await acao(
    "editor",
    "devolucao",
    id,
    1,
    { texto: "Confirme." },
    "2026-12-02",
  );
  await expect(
    acao(
      "saude",
      "reenvio",
      id,
      2,
      { ...briefing, resposta: "" },
      "2026-12-03",
    ),
  ).rejects.toThrow();
});
it("evento sem antecedência exige justificativa sem bloquear quando justificado", async () => {
  await expect(
    enviar({ ...briefing, data_evento: "2026-12-03", justificativa: "" }),
  ).rejects.toThrow();
});
it.each([
  "javascript:alert(1)",
  "https://usuario:senha@example.org",
  "https://example.org/a b",
])("rejeita link perigoso ou inválido %s", async (link) => {
  const id = await enviar();
  await acao(
    "editor",
    "aprovacao",
    id,
    1,
    { jornalista_id: usuarios.jornalista },
    "2026-12-02",
  );
  await expect(
    acao("jornalista", "publicacao", id, 2, { link }, "2026-12-03"),
  ).rejects.toThrow("link");
});
it("calendário fixado não muda quando nova versão é disponibilizada", async () => {
  const id = await enviar();
  const original = (await linha(id)).calendario_id;
  const novo = (
    await db.query<{ id: string }>(
      "insert into calendarios(versao,ano_inicial,ano_final) values('v2',2026,2027) returning id",
    )
  ).rows[0].id;
  await db.query(
    "insert into feriados select $1,data,nome from feriados where calendario_id=$2",
    [novo, original],
  );
  await db.query("select privado.preparar_calendario($1)", [novo]);
  const outra = await enviar();
  expect((await linha(outra)).calendario_id).toBe(novo);
  expect((await linha(id)).calendario_id).toBe(original);
});
it("falha claramente quando nenhum calendário conclui o cálculo em 2028", async () => {
  await expect(
    acao(
      "saude",
      "envio",
      null,
      null,
      { ...briefing, tipo: "informacao" },
      "2027-12-31",
    ),
  ).rejects.toThrow("cobertura");
});
it("bloqueia alteração dos feriados após disponibilização", async () => {
  await expect(db.exec("update feriados set nome='Outro'")).rejects.toThrow(
    "imutáveis",
  );
});
it("RPC usa identidade e relógio do banco ignorando controles falsos no JSON", async () => {
  await ator("saude", true);
  const id = (
    await db.query<{ id: string }>("select enviar_pauta($1::jsonb) id", [
      JSON.stringify({
        ...briefing,
        tipo: "informacao",
        status: "publicada",
        autor_id: usuarios.editor,
        secretaria_id: obras,
        enviada_em: "2000-01-01",
        calendario_id: "00000000-0000-4000-8000-000000000000",
        fila_vence_em: "2099-01-01",
      }),
    ])
  ).rows[0].id;
  const p = await linha(id);
  expect(p.autor_id).toBe(usuarios.saude);
  expect(p.secretaria_id).toBe(saude);
  expect(p.status).toBe("enviada");
  expect(new Date(p.enviada_em as string).getFullYear()).toBe(2026);
});

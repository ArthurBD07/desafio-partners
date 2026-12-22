import "server-only";
import { redirect } from "next/navigation";
import { sessao } from "@/models/sessao";
import { configurado } from "@/models/supabase";
import { cadastros, detalhe, historicos, listar } from "@/models/pautas";
import { z } from "zod";

// Consultas dos Server Components também passam pelo Controller e pela sessão.
export async function contexto() {
  if (!configurado()) redirect("/entrar");
  const ctx = await sessao();
  if (!ctx) redirect("/entrar");
  return ctx;
}
export async function consultarLista() {
  const { db, perfil } = await contexto();
  return {
    perfil,
    pautas: await listar(db),
    ...(await cadastros(db, perfil.papel === "editor")),
  };
}
export async function consultarDetalhe(id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const { db, perfil } = await contexto();
  const dados = await detalhe(db, id);
  return dados
    ? { perfil, ...dados, ...(await cadastros(db, perfil.papel === "editor")) }
    : null;
}
export async function consultarPainel() {
  const { db, perfil } = await contexto();
  if (perfil.papel !== "gestor") redirect("/sistema");
  return {
    pautas: await listar(db),
    eventos: await historicos(db),
    ...(await cadastros(db, false)),
  };
}

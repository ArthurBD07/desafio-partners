import "server-only";
import { redirect } from "next/navigation";
import { sessao } from "@/models/sessao";
import { configurado } from "@/models/supabase";
import { cadastros, detalhe, historicos, listar } from "@/models/pautas";
import { z } from "zod";
import {
  lerFiltros,
  pesquisarPautas,
  type ParametrosPesquisa,
} from "@/models/pesquisa";

// Consultas dos Server Components também passam pelo Controller e pela sessão.
export async function contexto() {
  if (!configurado()) redirect("/entrar");
  const ctx = await sessao();
  if (!ctx) redirect("/entrar");
  return ctx;
}
export async function consultarLista(parametros: ParametrosPesquisa = {}) {
  const { db, perfil } = await contexto();
  const [autorizadas, cadastro] = await Promise.all([
    listar(db),
    cadastros(db, perfil.papel === "editor"),
  ]);
  const filtros = lerFiltros(parametros);
  return {
    perfil,
    pautas: pesquisarPautas(autorizadas, cadastro.secretarias, filtros),
    total: autorizadas.length,
    filtros,
    ...cadastro,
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

import "server-only";
import { banco } from "./supabase";
import type { Perfil } from "./tipos";

export async function sessao() {
  const db = await banco();
  const {
    data: { user },
    error,
  } = await db.auth.getUser();
  if (error || !user) return null;
  const { data, error: perfilErro } = await db
    .from("perfis")
    .select("id,nome,papel,secretaria_id")
    .eq("id", user.id)
    .single();
  if (perfilErro || !data)
    throw new Error(
      "Seu acesso ainda não está vinculado a um perfil. Solicite a configuração ao responsável.",
    );
  return { db, perfil: data as Perfil };
}

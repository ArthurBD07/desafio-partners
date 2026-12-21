"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { banco, configurado } from "@/models/supabase";
import { executar } from "@/models/pautas";
import { briefingSchema, mensagemSchema, linkSchema } from "@/models/validacao";
import { contexto } from "./consultas";

export type Resultado = { erro?: string; campos?: Record<string, string> };
function falha(error: unknown): Resultado {
  return {
    erro:
      error instanceof Error
        ? error.message
        : "Ocorreu um problema. Tente novamente.",
  };
}
export async function entrar(_: Resultado, form: FormData): Promise<Resultado> {
  if (!configurado())
    return {
      erro: "Supabase não configurado. Siga os passos do README para conectar o projeto.",
    };
  const demo = String(form.get("demo") || "");
  const demos: Record<string, string> = {
    editor: "editor@demo.lagoaserena.test",
    jornalista: "jornalista@demo.lagoaserena.test",
    gestor: "gestor@demo.lagoaserena.test",
    saude: "saude@demo.lagoaserena.test",
    obras: "obras@demo.lagoaserena.test",
  };
  const email = demo ? demos[demo] : String(form.get("email") || "").trim();
  const senha = demo
    ? process.env.DEMO_HABILITADO === "true"
      ? process.env.DEMO_PASSWORD
      : undefined
    : String(form.get("senha") || "");
  if (!email || !senha || !z.email().safeParse(email).success)
    return {
      erro: demo
        ? "Acesso demo não configurado pelo responsável."
        : "Informe e-mail e senha.",
    };
  try {
    const db = await banco();
    const { error } = await db.auth.signInWithPassword({
      email,
      password: senha,
    });
    if (error)
      return {
        erro: "Não foi possível entrar. Confira e-mail e senha ou tente novamente em instantes.",
      };
  } catch {
    return { erro: "Não foi possível conectar ao serviço de autenticação." };
  }
  redirect("/sistema");
}
export async function sair(): Promise<Resultado> {
  const db = await banco();
  const { error } = await db.auth.signOut();
  if (error)
    return { erro: "Não foi possível encerrar a sessão. Tente novamente." };
  redirect("/entrar");
}
export async function salvarPauta(
  _: Resultado,
  form: FormData,
): Promise<Resultado> {
  const { db, perfil } = await contexto();
  if (!["secretaria", "editor"].includes(perfil.papel))
    return { erro: "Seu perfil não pode enviar pautas." };
  const validado = briefingSchema.safeParse(Object.fromEntries(form));
  if (!validado.success)
    return {
      erro: "Revise os campos indicados.",
      campos: Object.fromEntries(
        validado.error.issues.map((i) => [String(i.path[0]), i.message]),
      ),
    };
  let id: string;
  try {
    const original = String(form.get("id") || "");
    if (original) {
      const resposta = mensagemSchema.parse(form.get("resposta"));
      id = await executar(db, "responder_pauta", {
        p_id: z.uuid().parse(original),
        p_revisao: z.coerce
          .number()
          .int()
          .positive()
          .parse(form.get("revisao")),
        dados: { ...validado.data, resposta },
      });
    } else {
      const secretaria_id =
        perfil.papel === "secretaria"
          ? perfil.secretaria_id
          : z.uuid().parse(form.get("secretaria_id"));
      const canal =
        perfil.papel === "secretaria"
          ? "sistema"
          : z
              .enum(["telefone", "whatsapp", "sistema"])
              .parse(form.get("canal"));
      id = await executar(db, "enviar_pauta", {
        dados: { ...validado.data, secretaria_id, canal },
      });
    }
  } catch (error) {
    return error instanceof z.ZodError
      ? { erro: "Revise a resposta, o canal e a secretaria selecionados." }
      : falha(error);
  }
  revalidatePath("/sistema", "layout");
  redirect(`/sistema/pautas/${id}`);
}
export async function decidir(
  _: Resultado,
  form: FormData,
): Promise<Resultado> {
  const { db, perfil } = await contexto();
  let id: string;
  try {
    id = z.uuid().parse(form.get("id"));
    const revisao = z.coerce
      .number()
      .int()
      .positive()
      .parse(form.get("revisao"));
    const acao = z
      .enum(["aprovacao", "devolucao", "arquivamento", "publicacao"])
      .parse(form.get("acao"));
    if (acao === "publicacao") {
      if (perfil.papel !== "jornalista")
        return { erro: "Somente o jornalista atribuído pode publicar." };
      await executar(db, "publicar_pauta", {
        p_id: id,
        p_revisao: revisao,
        link: linkSchema.parse(form.get("link")),
      });
    } else {
      if (perfil.papel !== "editor")
        return { erro: "Somente o Editor pode decidir." };
      const dados =
        acao === "aprovacao"
          ? { jornalista_id: z.uuid().parse(form.get("jornalista_id")) }
          : { texto: mensagemSchema.parse(form.get("texto")) };
      await executar(db, "decidir_pauta", {
        p_id: id,
        p_revisao: revisao,
        acao,
        dados,
      });
    }
  } catch (error) {
    return error instanceof z.ZodError
      ? {
          erro: "Preencha um motivo, pergunta, jornalista ou link válido para a ação escolhida.",
        }
      : falha(error);
  }
  revalidatePath("/sistema", "layout");
  redirect(`/sistema/pautas/${id}`);
}

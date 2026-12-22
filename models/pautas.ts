import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Evento, Pauta, Perfil, Secretaria } from "./tipos";
import type { Calendario } from "./prazos";

function conferir(error: { message: string } | null) {
  if (error)
    throw new Error(
      "Não foi possível carregar os dados. Confira sua conexão e a aplicação dos arquivos SQL.",
    );
}
// PostgREST limita cada resposta; percorrer páginas evita cortar silenciosamente o painel.
async function todas<T>(
  consulta: (
    inicio: number,
    fim: number,
  ) => PromiseLike<{
    data: unknown[] | null;
    error: { message: string } | null;
  }>,
) {
  const linhas: T[] = [];
  for (let inicio = 0; ; inicio += 500) {
    const { data, error } = await consulta(inicio, inicio + 499);
    conferir(error);
    const pagina = (data || []) as T[];
    linhas.push(...pagina);
    if (pagina.length < 500) return linhas;
  }
}
export async function listar(db: SupabaseClient) {
  return todas<Pauta>((inicio, fim) =>
    db
      .from("pautas")
      .select("*")
      .order("fila_vence_em", { ascending: true, nullsFirst: false })
      .order("enviada_em", { ascending: false })
      .order("id")
      .range(inicio, fim),
  );
}
export async function cadastros(db: SupabaseClient, editor: boolean) {
  const { data, error } = await db
    .from("secretarias")
    .select("*")
    .order("nome");
  conferir(error);
  const jornalistas = editor
    ? await db
        .from("perfis")
        .select("id,nome,papel,secretaria_id")
        .eq("papel", "jornalista")
        .order("nome")
    : { data: [], error: null };
  conferir(jornalistas.error);
  return {
    secretarias: data as Secretaria[],
    jornalistas: jornalistas.data as Perfil[],
  };
}
export async function detalhe(db: SupabaseClient, id: string) {
  const { data, error } = await db
    .from("pautas")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  conferir(error);
  if (!data) return null;
  const pauta = data as Pauta;
  const eventos = await todas<Evento>((inicio, fim) =>
    db
      .from("eventos_pauta")
      .select("*")
      .eq("pauta_id", id)
      .order("ocorrido_em")
      .order("id")
      .range(inicio, fim),
  );
  const calendario = await db
    .from("calendarios")
    .select("ano_inicial,ano_final")
    .eq("id", pauta.calendario_id)
    .single();
  conferir(calendario.error);
  const feriados = await db
    .from("feriados")
    .select("data")
    .eq("calendario_id", pauta.calendario_id);
  conferir(feriados.error);
  return {
    pauta,
    eventos,
    calendario: {
      ...calendario.data,
      feriados: feriados.data!.map((x) => x.data),
    } as Calendario,
  };
}
export async function historicos(db: SupabaseClient) {
  return todas<Evento>((inicio, fim) =>
    db
      .from("eventos_pauta")
      .select("*")
      .order("ocorrido_em")
      .order("id")
      .range(inicio, fim),
  );
}
export async function executar(
  db: SupabaseClient,
  funcao: string,
  args: Record<string, unknown>,
) {
  const { data, error } = await db.rpc(funcao, args);
  if (error) {
    // Somente erros de negócio explícitos do SQL são apresentados; detalhes de infraestrutura não vazam.
    throw new Error(
      error.code === "P0001"
        ? error.message
        : "Não foi possível salvar. Confira os dados e tente novamente. Se outra pessoa alterou a pauta, recarregue a página.",
    );
  }
  return String(data);
}

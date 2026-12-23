import type { Pauta, Secretaria } from "./tipos";

const estados = [
  "enviada",
  "devolvida",
  "em_producao",
  "publicada",
  "arquivada",
] as const;
export type FiltrosPautas = { q: string; status: string };
export type ParametrosPesquisa = {
  q?: string | string[];
  status?: string | string[];
};

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/\s+/g, " ")
    .trim();
}

export function lerFiltros(parametros: ParametrosPesquisa = {}): FiltrosPautas {
  const q =
    typeof parametros.q === "string" ? parametros.q.trim().slice(0, 200) : "";
  const status =
    typeof parametros.status === "string" &&
    estados.some((estado) => estado === parametros.status)
      ? parametros.status
      : "";
  return { q, status };
}

// A entrada já foi autorizada pelo Supabase/RLS. A pesquisa apenas reduz esse
// conjunto, sem realizar uma consulta privilegiada nem combinar outros perfis.
export function pesquisarPautas(
  pautas: Pauta[],
  secretarias: Secretaria[],
  filtros: FiltrosPautas,
) {
  const termos = normalizar(filtros.q).split(" ").filter(Boolean);
  const nomes = new Map(secretarias.map((s) => [s.id, s.nome]));
  return pautas.filter((pauta) => {
    if (filtros.status && pauta.status !== filtros.status) return false;
    const conteudo = normalizar(
      [
        pauta.titulo,
        pauta.descricao,
        nomes.get(pauta.secretaria_id) ?? "",
      ].join(" "),
    );
    return termos.every((termo) => conteudo.includes(termo));
  });
}

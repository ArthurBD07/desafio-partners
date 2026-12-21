import { atrasada, dataLocal } from "./prazos";
import type { Evento, Pauta } from "./tipos";
export function indicadores(
  pautas: Pauta[],
  eventos: Evento[],
  mes: string,
  hoje: string,
) {
  const noMes = (data: string | null) =>
    Boolean(
      data && (data.length === 10 ? data : dataLocal(data)).startsWith(mes),
    );
  const enviadas = pautas.filter((p) => noMes(p.enviada_em));
  const respostas = pautas.filter((p) => noMes(p.primeira_resposta_vence_em));
  const elegiveis = respostas.filter(
    (p) => p.primeira_resposta_em || hoje > p.primeira_resposta_vence_em,
  );
  const decisoes = pautas.filter((p) => noMes(p.decisao_encerrada_em));
  const idsEventos = new Set(
    enviadas.filter((p) => p.tipo === "evento").map((p) => p.id),
  );
  const avaliados = eventos.filter(
    (e) =>
      e.tipo === "envio" && idsEventos.has(e.pauta_id) && e.detalhes.avaliacao,
  );
  const anterior = new Set(
    eventos.filter((e) => e.detalhes.periodo?.atrasado).map((e) => e.pauta_id),
  );
  const atual = (p: Pauta) =>
    p.status === "enviada" && atrasada(p.fila_vence_em, hoje);
  return {
    enviadas: enviadas.length,
    publicadas: pautas.filter((p) => noMes(p.publicada_em)).length,
    respostas: {
      noPrazo: elegiveis.filter((p) => p.primeira_resposta_no_prazo === true)
        .length,
      total: elegiveis.length,
      aguardando: respostas.length - elegiveis.length,
    },
    antecedencia: {
      noPrazo: avaliados.filter((e) => e.detalhes.avaliacao?.no_prazo).length,
      total: idsEventos.size,
    },
    atrasadas: enviadas.filter(atual).length,
    anteriores: enviadas.filter((p) => anterior.has(p.id)).length,
    pendencias: pautas.filter(atual).length,
    decisoes: decisoes.length,
    media: decisoes.length
      ? decisoes.reduce((n, p) => n + (p.dias_decisao ?? 0), 0) /
        decisoes.length
      : null,
  };
}
export function percentual(c: { noPrazo: number; total: number }) {
  return c.total
    ? `${((100 * c.noPrazo) / c.total).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% — ${c.noPrazo} de ${c.total}`
    : "Sem casos aplicáveis";
}

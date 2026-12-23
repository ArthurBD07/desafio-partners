import Link from "next/link";
import { atrasada } from "@/models/prazos";
import type { Evento, Pauta, Secretaria } from "@/models/tipos";
import { Icone } from "./icones";
export const rotulos = {
  enviada: "Enviada",
  devolvida: "Devolvida",
  em_producao: "Em produção",
  publicada: "Publicada",
  arquivada: "Arquivada",
};
export function formatar(data: string | null, horario = false) {
  if (!data) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(horario ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(data.length === 10 ? `${data}T12:00:00Z` : data));
}
export function prazo(p: Pauta, hoje: string) {
  if (p.status === "devolvida") return "Aguardando secretaria — prazo pausado";
  if (p.status !== "enviada") return "Decisão encerrada";
  return atrasada(p.fila_vence_em, hoje)
    ? `Atrasada — venceu em ${formatar(p.fila_vence_em)}`
    : p.fila_vence_em === hoje
      ? "Vence hoje"
      : `Vence em ${formatar(p.fila_vence_em)}`;
}
export function ListaPautas({
  pautas,
  secretarias,
  hoje,
  filtrando = false,
}: {
  pautas: Pauta[];
  secretarias: Secretaria[];
  hoje: string;
  filtrando?: boolean;
}) {
  if (!pautas.length)
    return (
      <div className="vazio">
        <span className="vazio-icone">
          <Icone nome={filtrando ? "busca" : "pautas"} width="28" height="28" />
        </span>
        <h2>
          {filtrando ? "Nenhuma pauta encontrada" : "Nenhuma pauta por aqui"}
        </h2>
        <p>
          {filtrando
            ? "Tente outra palavra ou remova o filtro de situação."
            : "As pautas disponíveis para seu perfil aparecerão nesta lista."}
        </p>
      </div>
    );
  return (
    <div className="lista-rolagem">
      <table className="tabela-pautas">
        <caption className="sr-only">
          Pautas disponíveis para seu perfil
        </caption>
        <thead>
          <tr>
            <th scope="col">Pauta / Secretaria</th>
            <th scope="col">Situação</th>
            <th scope="col">Prazo da Secom</th>
            <th scope="col">Enviada em</th>
            <th scope="col">
              <span className="sr-only">Abrir pauta</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {pautas.map((p) => (
            <tr key={p.id}>
              <td className="celula-titulo">
                <Link href={`/sistema/pautas/${p.id}`} className="pauta-titulo">
                  {p.titulo}
                </Link>
                <span className="pauta-origem">
                  {secretarias.find((s) => s.id === p.secretaria_id)?.nome}
                  {p.tipo === "evento" && (
                    <> · Evento em {formatar(p.data_evento)}</>
                  )}
                </span>
              </td>
              <td className="celula-status">
                <span className={`status ${p.status}`}>
                  <span aria-hidden="true" />
                  {rotulos[p.status]}
                </span>
              </td>
              <td className="celula-prazo">
                <span
                  className={
                    p.status === "enviada" && atrasada(p.fila_vence_em, hoje)
                      ? "prazo vencido"
                      : "prazo"
                  }
                >
                  {prazo(p, hoje)}
                </span>
              </td>
              <td className="celula-data">
                <time dateTime={p.enviada_em}>{formatar(p.enviada_em)}</time>
              </td>
              <td className="celula-abrir">
                <Link
                  className="abrir"
                  href={`/sistema/pautas/${p.id}`}
                  aria-label={`Ver pauta e histórico: ${p.titulo}`}
                >
                  <span>Ver pauta</span>
                  <Icone nome="seta" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Historico({ eventos }: { eventos: Evento[] }) {
  const nomes: Record<string, string> = {
    envio: "Pauta enviada",
    devolucao: "Devolução",
    reenvio: "Resposta e reenvio",
    aprovacao: "Aprovação e atribuição",
    arquivamento: "Arquivamento",
    publicacao: "Publicação",
  };
  return (
    <ol className="historico">
      {eventos.map((e) => (
        <li key={e.id}>
          <div className="entre">
            <strong>{nomes[e.tipo] || e.tipo}</strong>
            <time dateTime={e.ocorrido_em}>
              {formatar(e.ocorrido_em, true)}
            </time>
          </div>
          <p className="ajuda">
            {e.autor_nome} ·{" "}
            {e.status_anterior
              ? `${rotulos[e.status_anterior as keyof typeof rotulos] || e.status_anterior} → `
              : ""}
            {rotulos[e.status_novo as keyof typeof rotulos]}
          </p>
          {e.texto && <p className="texto">{e.texto}</p>}
          {e.detalhes.periodo && (
            <p className="ajuda">
              Passagem de {formatar(e.detalhes.periodo.inicio)} a{" "}
              {formatar(e.detalhes.periodo.fim)} · vencimento{" "}
              {formatar(e.detalhes.periodo.vencimento)} ·{" "}
              {e.detalhes.periodo.atrasado
                ? "Encerrada com atraso"
                : "Encerrada no prazo"}
            </p>
          )}
          {e.detalhes.avaliacao && (
            <p className="alerta">
              {e.tipo === "envio"
                ? "Antecedência no envio original"
                : "Reavaliação operacional"}
              : {e.detalhes.avaliacao.dias} dias úteis —{" "}
              {e.detalhes.avaliacao.no_prazo
                ? "com antecedência"
                : "fora do prazo"}
              . Referência: {formatar(e.detalhes.avaliacao.envio)} →{" "}
              {formatar(e.detalhes.avaliacao.evento)}.
            </p>
          )}
          {e.detalhes.alteracoes && (
            <details>
              <summary>Campos corrigidos</summary>
              <dl>
                {Object.entries(e.detalhes.alteracoes).map(([campo, v]) => (
                  <div key={campo}>
                    <dt>{campo.replaceAll("_", " ")}</dt>
                    <dd>
                      <s>{String(v.anterior || "Não informado")}</s> →{" "}
                      {String(v.novo || "Não informado")}
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          {e.detalhes.briefing && (
            <details>
              <summary>Briefing no envio original</summary>
              <dl>
                {[
                  "titulo",
                  "descricao",
                  "porta_voz",
                  "telefone",
                  "data_evento",
                  "local_evento",
                  "justificativa",
                ].map((k) => (
                  <div key={k}>
                    <dt>{k.replaceAll("_", " ")}</dt>
                    <dd>
                      {String(e.detalhes.briefing?.[k] || "Não informado")}
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
        </li>
      ))}
    </ol>
  );
}

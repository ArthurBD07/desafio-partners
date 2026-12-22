import Link from "next/link";
import { atrasada } from "@/models/prazos";
import type { Evento, Pauta, Secretaria } from "@/models/tipos";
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
}: {
  pautas: Pauta[];
  secretarias: Secretaria[];
  hoje: string;
}) {
  if (!pautas.length)
    return (
      <div className="vazio">
        <h2>Nenhuma pauta por aqui</h2>
        <p>As pautas disponíveis para seu perfil aparecerão nesta lista.</p>
      </div>
    );
  return (
    <div className="lista">
      {pautas.map((p) => (
        <Link
          className="cartao pauta"
          key={p.id}
          href={`/sistema/pautas/${p.id}`}
        >
          <div className="entre">
            <span className={`status ${p.status}`}>{rotulos[p.status]}</span>
            <span className="ajuda">{formatar(p.enviada_em)}</span>
          </div>
          <h2>{p.titulo}</h2>
          <p className="ajuda">
            {secretarias.find((s) => s.id === p.secretaria_id)?.nome} ·{" "}
            {p.tipo === "evento"
              ? `Evento em ${formatar(p.data_evento)}`
              : "Informação / serviço"}
          </p>
          <p
            className={
              p.status === "enviada" && atrasada(p.fila_vence_em, hoje)
                ? "prazo vencido"
                : "prazo"
            }
          >
            {prazo(p, hoje)}
          </p>
          <span className="abrir">Ver pauta e histórico →</span>
        </Link>
      ))}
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

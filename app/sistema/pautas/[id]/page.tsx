import Link from "next/link";
import { notFound } from "next/navigation";
import { consultarDetalhe } from "@/controllers/consultas";
import { Compartilhar, FormDecisao, FormPauta } from "@/components/formularios";
import { Historico, formatar, prazo, rotulos } from "@/components/pautas";
import { acumulado, dataLocal } from "@/models/prazos";
import { Icone } from "@/components/icones";

export default async function Detalhe({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const dados = await consultarDetalhe((await params).id);
  if (!dados) notFound();
  const {
    pauta: p,
    perfil,
    eventos,
    secretarias,
    jornalistas,
    calendario,
  } = dados;
  const hoje = dataLocal(new Date());
  const periodos = eventos.flatMap((e) =>
    e.detalhes.periodo
      ? [{ inicio: e.detalhes.periodo.inicio, fim: e.detalhes.periodo.fim }]
      : [],
  );
  if (p.periodo_secom_iniciado_em)
    periodos.push({
      inicio: dataLocal(p.periodo_secom_iniciado_em),
      fim: hoje,
    });
  let tempo: string;
  try {
    tempo = String(p.dias_decisao ?? acumulado(periodos, calendario));
  } catch {
    tempo = "Indisponível: calendário sem cobertura";
  }
  const anterior = eventos.some((e) => e.detalhes.periodo?.atrasado);
  const avaliacao = eventos.filter((e) => e.detalhes.avaliacao).at(-1)
    ?.detalhes.avaliacao;
  const atribuicao = eventos.find((e) => e.tipo === "aprovacao")?.detalhes
    .jornalista_nome;
  return (
    <>
      <Link className="voltar" href="/sistema">
        <Icone nome="voltar" /> Voltar às pautas
      </Link>
      <div className="titulo-pagina">
        <div>
          <span className={`status ${p.status}`}>{rotulos[p.status]}</span>
          <h1>{p.titulo}</h1>
          <p className="ajuda">
            {secretarias.find((s) => s.id === p.secretaria_id)?.nome} ·{" "}
            {p.canal} · envio original em {formatar(p.enviada_em, true)}
          </p>
        </div>
      </div>
      {eventos.length > 0 && (
        <div className="atualizacao" role="status">
          Última atualização: {formatar(eventos.at(-1)!.ocorrido_em, true)}.
        </div>
      )}
      <div className="grade detalhe">
        <div className="pilha">
          <section className="cartao briefing">
            <h2>Briefing atualizado</h2>
            {atribuicao && (
              <p className="ajuda">Jornalista responsável: {atribuicao}</p>
            )}
            <p className="texto">{p.descricao}</p>
            <dl>
              <div>
                <dt>Porta-voz</dt>
                <dd>{p.porta_voz}</dd>
              </div>
              <div>
                <dt>Contato</dt>
                <dd>
                  <a href={`tel:${p.telefone.replace(/[^+\d]/g, "")}`}>
                    {p.telefone}
                  </a>
                </dd>
              </div>
              {p.tipo === "evento" && (
                <>
                  <div>
                    <dt>Data do evento</dt>
                    <dd>{formatar(p.data_evento)}</dd>
                  </div>
                  <div>
                    <dt>Local</dt>
                    <dd>{p.local_evento}</dd>
                  </div>
                  <div>
                    <dt>Justificativa de antecedência</dt>
                    <dd>{p.justificativa || "Não informada"}</dd>
                  </div>
                </>
              )}
            </dl>
            {avaliacao && !avaliacao.no_prazo && (
              <div className="alerta aviso">
                Evento sem antecedência suficiente: {avaliacao.dias} dias úteis
                na última avaliação. Este alerta não é atraso da Secom.
              </div>
            )}
            {p.link_publicacao && <Compartilhar link={p.link_publicacao} />}
          </section>
          {perfil.papel === "secretaria" && p.status === "devolvida" && (
            <section className="cartao">
              <h2>Corrigir e responder</h2>
              <p className="alerta">
                Pergunta do editor:{" "}
                {eventos.filter((e) => e.tipo === "devolucao").at(-1)?.texto}
              </p>
              <FormPauta pauta={p} secretarias={secretarias} editor={false} />
            </section>
          )}
          <section className="cartao secao-historico">
            <h2>Histórico da pauta</h2>
            <Historico eventos={eventos} />
          </section>
        </div>
        <aside className="pilha">
          <section className="cartao">
            <h2>Prazos e decisão</h2>
            <p className="prazo">{prazo(p, hoje)}</p>
            {anterior && (
              <p className="vencido">Houve atraso anterior registrado.</p>
            )}
            <dl>
              <div>
                <dt>Primeira resposta</dt>
                <dd>
                  {p.primeira_resposta_em
                    ? `${formatar(p.primeira_resposta_em, true)} · ${p.primeira_resposta_no_prazo ? "no prazo" : "fora do prazo"}`
                    : `Ainda sem resposta · vence ${formatar(p.primeira_resposta_vence_em)}`}
                </dd>
              </div>
              <div>
                <dt>Tempo de decisão com a Secom</dt>
                <dd>{tempo} dias úteis contabilizados</dd>
              </div>
            </dl>
            <p className="ajuda">
              Datas inteiras, sem frações de horas. Devoluções e produção não
              entram no acumulado.
            </p>
          </section>
          {perfil.papel === "editor" && p.status === "enviada" && (
            <>
              <section className="cartao">
                <h2>Aprovar pauta</h2>
                <FormDecisao
                  pauta={p}
                  acao="aprovacao"
                  jornalistas={jornalistas}
                />
              </section>
              <section className="cartao">
                <h2>Pedir informações</h2>
                <FormDecisao pauta={p} acao="devolucao" />
              </section>
            </>
          )}
          {perfil.papel === "editor" &&
            ["enviada", "devolvida", "em_producao"].includes(p.status) && (
              <section className="cartao">
                <h2>Arquivar</h2>
                <p className="ajuda">
                  O motivo ficará disponível à secretaria e ao jornalista
                  atribuído.
                </p>
                <FormDecisao pauta={p} acao="arquivamento" />
              </section>
            )}
          {perfil.papel === "jornalista" &&
            p.status === "em_producao" &&
            p.jornalista_id === perfil.id && (
              <section className="cartao">
                <h2>Publicar matéria</h2>
                <FormDecisao pauta={p} acao="publicacao" />
              </section>
            )}
        </aside>
      </div>
    </>
  );
}

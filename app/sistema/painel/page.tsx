import { consultarPainel } from "@/controllers/consultas";
import { dataLocal } from "@/models/prazos";
import { indicadores, percentual } from "@/models/indicadores";
import { formatar } from "@/components/pautas";
export default async function Painel({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const { pautas, eventos, secretarias } = await consultarPainel();
  const hoje = dataLocal(new Date());
  const pedido = (await searchParams).mes;
  const mes =
    pedido && /^\d{4}-(0[1-9]|1[0-2])$/.test(pedido)
      ? pedido
      : hoje.slice(0, 7);
  const total = indicadores(pautas, eventos, mes, hoje);
  const cartoes = [
    [
      "Pautas enviadas",
      String(total.enviadas),
      "Mês do envio original. Reenvios não são novos envios.",
    ],
    [
      "Pautas publicadas",
      String(total.publicadas),
      "Mês do registro da publicação no sistema.",
    ],
    [
      "Primeira resposta no prazo",
      percentual(total.respostas),
      `Mês do vencimento original. ${total.respostas.aguardando} aguardando resposta, dentro do prazo. Vencidas sem resposta entram como descumprimento.`,
    ],
    [
      "Eventos com antecedência no envio original",
      percentual(total.antecedencia),
      "Mês do envio original. Todos os eventos, em qualquer status. Alterações posteriores têm alerta operacional separado.",
    ],
    [
      "Pautas atrasadas atualmente",
      String(total.atrasadas),
      "Mês do envio original. Agora enviadas com vencimento atual ultrapassado.",
    ],
    [
      "Com atraso anterior registrado",
      String(total.anteriores),
      "Mês do envio original. Passagem anterior encerrada após o prazo. Pode se sobrepor ao atraso atual: não somar.",
    ],
    [
      "Tempo médio de decisão com a Secom",
      total.media === null
        ? "Sem decisões encerradas"
        : `${total.media.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} dias úteis`,
      `Mês da aprovação ou arquivamento sem aprovação. ${total.decisoes} decisões encerradas; inclui zero e exclui pendentes. Datas inteiras, não horas trabalhadas.`,
    ],
  ];
  return (
    <>
      <div className="titulo-pagina">
        <div>
          <p className="sobretitulo">Gestão da comunicação</p>
          <h1>Painel mensal</h1>
          <p className="ajuda">
            Atualizado em {formatar(new Date().toISOString(), true)}. Resultados
            consultados agora; não representam uma fotografia do encerramento do
            mês.
          </p>
        </div>
        <form className="acoes">
          <label>
            Mês de referência
            <input type="month" name="mes" defaultValue={mes} required />
          </label>
          <button>Consultar</button>
        </form>
      </div>
      <section className="resumo-global">
        <div>
          <h2>Pendências atuais — todos os meses</h2>
          <p>Não segue o filtro mensal. Não somar às contagens mensais.</p>
        </div>
        <strong>{total.pendencias}</strong>
      </section>
      <div className="grade indicadores">
        {cartoes.map(([nome, valor, exp]) => (
          <section className="cartao indicador" key={nome}>
            <h2>{nome}</h2>
            <strong>{valor}</strong>
            <p className="ajuda">{exp}</p>
          </section>
        ))}
      </div>
      <section className="cartao">
        <h2>Por secretaria</h2>
        <p className="ajuda">
          As mesmas referências de data dos indicadores acima. Percentuais
          mostram numerador e denominador.
        </p>
        <div
          className="tabela-rolagem"
          tabIndex={0}
          role="region"
          aria-label="Indicadores por secretaria"
        >
          <table>
            <thead>
              <tr>
                {[
                  "Secretaria",
                  "Enviadas",
                  "Publicadas",
                  "1ª resposta no prazo",
                  "Antecedência original",
                  "Atraso atual",
                  "Atraso anterior",
                  "Tempo médio",
                ].map((v) => (
                  <th key={v} scope="col">
                    {v}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {secretarias.map((s) => {
                const ps = pautas.filter((p) => p.secretaria_id === s.id);
                const ids = new Set(ps.map((p) => p.id));
                const n = indicadores(
                  ps,
                  eventos.filter((e) => ids.has(e.pauta_id)),
                  mes,
                  hoje,
                );
                return (
                  <tr key={s.id}>
                    <th scope="row">{s.nome}</th>
                    <td>{n.enviadas}</td>
                    <td>{n.publicadas}</td>
                    <td>{percentual(n.respostas)}</td>
                    <td>{percentual(n.antecedencia)}</td>
                    <td>{n.atrasadas}</td>
                    <td>{n.anteriores}</td>
                    <td>
                      {n.media === null
                        ? "Sem decisões encerradas"
                        : `${n.media.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} dias · ${n.decisoes} decisões`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

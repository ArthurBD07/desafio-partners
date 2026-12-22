"use client";
import { useActionState, useState } from "react";
import {
  entrar,
  salvarPauta,
  decidir,
  sair,
  type Resultado,
} from "@/controllers/acoes";
import type { Pauta, Perfil, Secretaria } from "@/models/tipos";
import { Icone } from "./icones";

export function Logout() {
  const [resultado, action, pending] = useActionState(sair, {});
  return (
    <form action={action}>
      <button className="secundario" disabled={pending}>
        {pending ? "Saindo…" : "Sair"}
      </button>
      {resultado.erro && (
        <span role="alert" className="erro-campo">
          {resultado.erro}
        </span>
      )}
    </form>
  );
}

function Erro({ resultado }: { resultado: Resultado }) {
  return resultado.erro ? (
    <div className="alerta erro" role="alert">
      {resultado.erro}
    </div>
  ) : null;
}

export function Login({
  habilitado,
  demos,
}: {
  habilitado: boolean;
  demos: boolean;
}) {
  const [resultado, action, pending] = useActionState(entrar, {});
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  return (
    <form action={action} className="pilha login-form">
      <Erro resultado={resultado} />
      <label>
        E-mail
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Seu e-mail de acesso"
        />
      </label>
      <label>
        Senha
        <input
          name="senha"
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          placeholder="Sua senha"
        />
      </label>
      <button className="entrar-botao" disabled={pending || !habilitado}>
        {pending ? "Entrando…" : "Entrar no sistema"}
        <Icone nome="seta" />
      </button>
      {demos && (
        <fieldset className="acessos-demo" disabled={pending || !habilitado}>
          <legend>Acessos de demonstração</legend>
          <p className="ajuda">
            Escolha um perfil para conhecer o sistema com dados fictícios.
          </p>
          <div className="demo-perfis">
            {[
              {
                id: "editor",
                nome: "Editor",
                descricao: "Avaliar e atribuir pautas",
                icone: "pautas",
              },
              {
                id: "jornalista",
                nome: "Jornalista",
                descricao: "Produzir e publicar",
                icone: "pautas",
              },
              {
                id: "gestor",
                nome: "Gestor",
                descricao: "Acompanhar indicadores",
                icone: "painel",
              },
              {
                id: "saude",
                nome: "Saúde",
                descricao: "Enviar e acompanhar",
                icone: "mais",
              },
              {
                id: "obras",
                nome: "Obras",
                descricao: "Enviar e acompanhar",
                icone: "mais",
              },
            ].map((perfil) => (
              <button
                key={perfil.id}
                name="demo"
                value={perfil.id}
                formNoValidate
                className="demo-perfil"
                aria-label={perfil.nome}
              >
                <span className="demo-perfil-icone">
                  <Icone nome={perfil.icone as "pautas" | "painel" | "mais"} />
                </span>
                <span>
                  <strong>{perfil.nome}</strong>
                  <small>{perfil.descricao}</small>
                </span>
                <Icone nome="seta" />
              </button>
            ))}
          </div>
          <p className="demo-nota">
            Contas autenticadas · Ambiente de avaliação
          </p>
        </fieldset>
      )}
    </form>
  );
}

export function FormPauta({
  pauta,
  secretarias,
  editor,
}: {
  pauta?: Pauta;
  secretarias: Secretaria[];
  editor: boolean;
}) {
  const [resultado, action, pending] = useActionState(salvarPauta, {});
  const [tipo, setTipo] = useState(pauta?.tipo || "informacao");
  // Campos controlados não são apagados pelo reset automático de formulários das Server Actions.
  const [valores, setValores] = useState<Record<string, string>>({});
  const atualizar = (nome: string, valor: string) =>
    setValores((antes) => ({ ...antes, [nome]: valor }));
  const [revisao, setRevisao] = useState<Record<string, string> | null>(null);
  function campo(
    nome: string,
    label: string,
    max: number,
    multilinha = false,
    required = true,
    valor?: string | null,
  ) {
    const erro = resultado.campos?.[nome];
    return (
      <label>
        {label}
        {required && <span className="ajuda"> · obrigatório</span>}
        {multilinha ? (
          <textarea
            name={nome}
            required={required}
            maxLength={max}
            value={valores[nome] ?? valor ?? ""}
            onChange={(e) => atualizar(nome, e.target.value)}
            rows={nome === "descricao" ? 6 : 3}
            aria-invalid={Boolean(erro)}
            aria-describedby={erro ? `erro-${nome}` : undefined}
          />
        ) : (
          <input
            name={nome}
            required={required}
            maxLength={max}
            value={valores[nome] ?? valor ?? ""}
            onChange={(e) => atualizar(nome, e.target.value)}
            type={nome === "telefone" ? "tel" : "text"}
            autoComplete={nome === "telefone" ? "tel" : "off"}
            aria-invalid={Boolean(erro)}
            aria-describedby={erro ? `erro-${nome}` : undefined}
          />
        )}{" "}
        {erro && (
          <span className="erro-campo" id={`erro-${nome}`}>
            {erro}
          </span>
        )}
      </label>
    );
  }
  return (
    <form
      action={action}
      className="pilha"
      onChange={() => setRevisao(null)}
      onSubmit={(e) => {
        if (!revisao) {
          e.preventDefault();
          setRevisao(
            Object.fromEntries(
              Array.from(new FormData(e.currentTarget).entries())
                .filter(([k]) => !["id", "revisao"].includes(k))
                .map(([k, v]) => [k, String(v)]),
            ),
          );
        }
      }}
    >
      <Erro resultado={resultado} />
      {pauta && (
        <>
          <input type="hidden" name="id" value={pauta.id} />
          <input type="hidden" name="revisao" value={pauta.revisao} />
        </>
      )}
      {editor && !pauta && (
        <div className="grade dois">
          <label>
            Secretaria de origem
            <select
              name="secretaria_id"
              required
              value={valores.secretaria_id || ""}
              onChange={(e) => atualizar("secretaria_id", e.target.value)}
            >
              <option value="" disabled>
                Selecione a secretaria
              </option>
              {secretarias.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome}
                </option>
              ))}
            </select>
          </label>
          <label>
            Canal de recebimento
            <select
              name="canal"
              value={valores.canal || "telefone"}
              onChange={(e) => atualizar("canal", e.target.value)}
            >
              <option value="telefone">Telefone</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="sistema">Sistema</option>
            </select>
          </label>
          <p className="ajuda">
            A medição começa no cadastro. A espera anterior não é contabilizada.
          </p>
        </div>
      )}
      {campo("titulo", "Título da pauta", 160, false, true, pauta?.titulo)}
      {campo(
        "descricao",
        "Descrição e informações para a matéria",
        10000,
        true,
        true,
        pauta?.descricao,
      )}
      <div className="grade dois">
        {campo("porta_voz", "Porta-voz", 160, false, true, pauta?.porta_voz)}
        {campo(
          "telefone",
          "Telefone com DDD",
          30,
          false,
          true,
          pauta?.telefone,
        )}
      </div>
      <label>
        Tipo da pauta
        {pauta ? (
          <>
            <input
              readOnly
              value={tipo === "evento" ? "Evento" : "Informação"}
            />
            <input type="hidden" name="tipo" value={tipo} />
          </>
        ) : (
          <select
            name="tipo"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as "evento" | "informacao")}
          >
            <option value="informacao">Informação / serviço</option>
            <option value="evento">Evento com data e local</option>
          </select>
        )}
      </label>
      {tipo === "evento" && (
        <fieldset className="pilha">
          <legend>Dados do evento</legend>
          <div className="grade dois">
            <label>
              Data do evento · obrigatório
              <input
                name="data_evento"
                type="date"
                required
                value={valores.data_evento ?? pauta?.data_evento ?? ""}
                onChange={(e) => atualizar("data_evento", e.target.value)}
              />
              {resultado.campos?.data_evento && (
                <span className="erro-campo">
                  {resultado.campos.data_evento}
                </span>
              )}
            </label>
            {campo(
              "local_evento",
              "Local",
              300,
              false,
              true,
              pauta?.local_evento,
            )}
          </div>
          <p className="ajuda">
            São necessários 5 dias úteis entre o envio e o evento, sem contar
            essas duas datas. Se a data for corrigida, a avaliação usa o dia do
            reenvio. O servidor confirma a antecedência ao salvar.
          </p>
          {campo(
            "justificativa",
            "Justificativa se não houver antecedência suficiente",
            2000,
            true,
            false,
            pauta?.justificativa,
          )}
        </fieldset>
      )}
      {pauta && campo("resposta", "Resposta à pergunta do editor", 2000, true)}
      {revisao && (
        <section className="alerta" aria-live="polite">
          <h3>Revise antes de confirmar</h3>
          <p>{revisao.titulo}</p>
          <p className="ajuda">
            Confira os dados acima. Alterar qualquer campo exige uma nova
            revisão. Após confirmar, a pauta será encaminhada à Secom.
          </p>
        </section>
      )}
      <div className="acoes">
        <button disabled={pending}>
          {pending
            ? "Salvando…"
            : revisao
              ? pauta
                ? "Confirmar reenvio"
                : "Confirmar envio"
              : "Revisar dados"}
        </button>
      </div>
    </form>
  );
}

export function FormDecisao({
  pauta,
  acao,
  jornalistas = [],
}: {
  pauta: Pauta;
  acao: "aprovacao" | "devolucao" | "arquivamento" | "publicacao";
  jornalistas?: Perfil[];
}) {
  const [resultado, action, pending] = useActionState(decidir, {});
  const [revisao, setRevisao] = useState(false);
  const [valor, setValor] = useState("");
  const nomes = {
    aprovacao: "Aprovar e atribuir",
    devolucao: "Devolver à secretaria",
    arquivamento: "Arquivar pauta",
    publicacao: "Registrar publicação",
  };
  return (
    <form
      action={action}
      className="pilha"
      onChange={() => setRevisao(false)}
      onSubmit={(e) => {
        if (!revisao) {
          e.preventDefault();
          setRevisao(true);
        }
      }}
    >
      <input type="hidden" name="id" value={pauta.id} />
      <input type="hidden" name="revisao" value={pauta.revisao} />
      <input type="hidden" name="acao" value={acao} />
      <Erro resultado={resultado} />
      {acao === "aprovacao" ? (
        <label>
          Jornalista responsável
          <select
            name="jornalista_id"
            required
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          >
            <option value="" disabled>
              Escolha o jornalista
            </option>
            {jornalistas.map((j) => (
              <option value={j.id} key={j.id}>
                {j.nome}
              </option>
            ))}
          </select>
        </label>
      ) : acao === "publicacao" ? (
        <label>
          Link completo da matéria
          <input
            name="link"
            type="url"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            required
            maxLength={2000}
            placeholder="https://…"
          />
          <span className="ajuda">
            Confira com atenção: não será possível corrigir o link após
            publicar.
          </span>
        </label>
      ) : (
        <label>
          {acao === "devolucao"
            ? "Pergunta para a secretaria"
            : "Motivo do arquivamento"}
          <textarea
            name="texto"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            required
            maxLength={2000}
            rows={3}
          />
        </label>
      )}
      {revisao && (
        <div className="alerta" role="status">
          Revise o preenchimento acima e confirme:{" "}
          <strong>{nomes[acao]}</strong>.
          {acao === "arquivamento" && " A pauta ficará encerrada."}
        </div>
      )}
      <button
        className={acao === "arquivamento" ? "perigo" : ""}
        disabled={pending || (acao === "aprovacao" && !jornalistas.length)}
      >
        {pending
          ? "Salvando…"
          : revisao
            ? `Confirmar: ${nomes[acao]}`
            : nomes[acao]}
      </button>
    </form>
  );
}

export function Compartilhar({ link }: { link: string }) {
  const [mensagem, setMensagem] = useState("");
  return (
    <div className="acoes">
      <a
        className="botao"
        href={link}
        target="_blank"
        rel="noopener noreferrer"
      >
        Abrir matéria ↗
      </a>
      <button
        className="secundario"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(link);
            setMensagem("Link copiado.");
          } catch {
            setMensagem(
              "Não foi possível copiar. Selecione e copie o link abaixo.",
            );
          }
        }}
      >
        Copiar link
      </button>
      <span role="status">{mensagem}</span>
      <a className="link-publicacao" href={link}>
        {link}
      </a>
    </div>
  );
}

import { Login } from "@/components/formularios";
import { Marca, Icone } from "@/components/icones";
import { configurado } from "@/models/supabase";
export default function Entrar() {
  const pronto = configurado();
  return (
    <div className="pagina-acesso">
      <header className="acesso-cabecalho">
        <Marca />
        <span className="identificador-acesso">Secretaria de Comunicação</span>
      </header>
      <main className="entrada" id="conteudo">
        <section className="apresentacao">
          <span className="sobretitulo">SECOM / LAGOA SERENA</span>
          <h1>
            Central
            <br /> de pautas.
          </h1>
          <p>
            Um espaço de trabalho para as secretarias e a equipe de comunicação.
          </p>
          <ol className="etapas-acesso">
            <li>
              <span>01</span>
              <div>
                <strong>Envie uma sugestão</strong>
                <small>Informações, contatos e datas em um só lugar.</small>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>Acompanhe a avaliação</strong>
                <small>Decisões e pedidos de informação registrados.</small>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>Compartilhe a publicação</strong>
                <small>O link da matéria volta para a sua secretaria.</small>
              </div>
            </li>
          </ol>
          <div className="acesso-reserva">
            <Icone nome="cadeado" />
            <span>Cada secretaria acompanha apenas as próprias pautas.</span>
          </div>
        </section>
        <section className="acesso">
          <div className="acesso-titulo">
            <p className="sobretitulo">ACESSO INSTITUCIONAL</p>
            <h2>Entrar na central</h2>
            <p className="ajuda">Use o acesso fornecido para sua equipe.</p>
          </div>
          {!pronto && (
            <div className="alerta" role="status">
              <strong>Configuração necessária</strong>
              <p>
                O Supabase ainda não foi conectado. Siga a configuração descrita
                no README.
              </p>
            </div>
          )}
          <Login
            habilitado={pronto}
            demos={process.env.DEMO_HABILITADO === "true"}
          />
        </section>
      </main>
      <footer className="acesso-rodape">
        <span>Prefeitura de Lagoa Serena · Secretaria de Comunicação</span>
        <span>Projeto de avaliação · Dados fictícios</span>
      </footer>
    </div>
  );
}

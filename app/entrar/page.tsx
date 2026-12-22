import Link from "next/link";
import { Login } from "@/components/formularios";
import { configurado } from "@/models/supabase";

export default function Entrar() {
  const pronto = configurado();
  return (
    <main className="entrada">
      <section className="apresentacao">
        <Link href="/" className="marca">
          LS{" "}
          <span>
            Lagoa Serena
            <br />
            <small>Secretaria de Comunicação</small>
          </span>
        </Link>
        <div>
          <p className="sobretitulo">Da sugestão à publicação</p>
          <h1>
            Informação organizada.
            <br />
            Comunicação que chega.
          </h1>
          <p>
            Um só lugar para enviar pautas, reunir o briefing e acompanhar cada
            decisão da Secom.
          </p>
        </div>
        <p className="ajuda">Projeto de avaliação · Prefeitura fictícia</p>
      </section>
      <section className="acesso">
        <div className="cartao">
          <p className="sobretitulo">Central de pautas</p>
          <h2>Bem-vindo de volta</h2>
          <p className="ajuda">Entre com o acesso fornecido para sua equipe.</p>
          {!pronto && (
            <div className="alerta" role="status">
              <strong>Configuração necessária</strong>
              <p>
                O Supabase ainda não foi conectado. Configure as variáveis de
                ambiente e aplique os arquivos SQL seguindo o README. Nenhum
                acesso ou dado está sendo simulado.
              </p>
            </div>
          )}
          <Login
            habilitado={pronto}
            demos={process.env.DEMO_HABILITADO === "true"}
          />
        </div>
      </section>
    </main>
  );
}

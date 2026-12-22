import Link from "next/link";
import { contexto } from "@/controllers/consultas";
import { Logout } from "@/components/formularios";
import { Marca } from "@/components/icones";
import { Navegacao } from "@/components/navegacao";
export const dynamic = "force-dynamic";
const papeis = {
  secretaria: "Secretaria",
  editor: "Editor",
  jornalista: "Jornalista",
  gestor: "Gestor",
};
export default async function SistemaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { perfil } = await contexto();
  return (
    <div className="sistema-shell">
      <aside className="lateral">
        <Link
          href="/sistema"
          className="link-marca"
          aria-label="Central de pautas, início"
        >
          <Marca compacta />
        </Link>
        <p className="grupo-nav">ÁREA DE TRABALHO</p>
        <Navegacao papel={perfil.papel} />
        <div className="lateral-info">
          <span className="ponto-demo" />
          Ambiente de demonstração
          <small>Prefeitura fictícia de Lagoa Serena</small>
        </div>
      </aside>
      <div className="area-trabalho">
        <header className="cabecalho">
          <div className="contexto-cabecalho">
            <span>Secretaria de Comunicação</span>
            <span className="separador-cabecalho">/</span>
            <strong>Gestão de pautas</strong>
          </div>
          <div className="usuario">
            <span className="avatar" aria-hidden="true">
              {perfil.nome
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((n) => n[0])
                .join("")}
            </span>
            <span>
              {perfil.nome}
              <small>{papeis[perfil.papel]}</small>
            </span>
            <Logout />
          </div>
        </header>
        <div className="corpo">
          <main id="conteudo">{children}</main>
        </div>
        <footer className="rodape-sistema">
          <span>Secom · Lagoa Serena</span>
          <span>Dados fictícios para avaliação técnica</span>
        </footer>
      </div>
    </div>
  );
}

import Link from "next/link";
import { contexto } from "@/controllers/consultas";
import { Logout } from "@/components/formularios";
export const dynamic = "force-dynamic";
export default async function SistemaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { perfil } = await contexto();
  return (
    <>
      <header className="cabecalho">
        <Link href="/sistema" className="marca">
          LS{" "}
          <span>
            Central de pautas<small>Lagoa Serena · Secom</small>
          </span>
        </Link>
        <div className="usuario">
          <span>
            {perfil.nome}
            <small>{perfil.papel}</small>
          </span>
          <Logout />
        </div>
      </header>
      <div className="corpo">
        <nav aria-label="Principal">
          <Link href="/sistema">
            {perfil.papel === "editor" ? "Fila de pautas" : "Minhas pautas"}
          </Link>
          {["secretaria", "editor"].includes(perfil.papel) && (
            <Link href="/sistema/nova">Nova pauta</Link>
          )}
          {perfil.papel === "gestor" && (
            <Link href="/sistema/painel">Painel mensal</Link>
          )}
        </nav>
        <main id="conteudo">{children}</main>
      </div>
      <footer>
        Prefeitura fictícia de Lagoa Serena · Dados de demonstração
      </footer>
    </>
  );
}

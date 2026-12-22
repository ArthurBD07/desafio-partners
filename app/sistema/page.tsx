import Link from "next/link";
import { redirect } from "next/navigation";
import { consultarLista } from "@/controllers/consultas";
import { ListaPautas } from "@/components/pautas";
import { dataLocal } from "@/models/prazos";
export default async function Lista() {
  const { perfil, pautas, secretarias } = await consultarLista();
  if (perfil.papel === "gestor") redirect("/sistema/painel");
  return (
    <>
      <div className="titulo-pagina">
        <div>
          <p className="sobretitulo">
            {perfil.papel === "editor"
              ? "Atendimento da Secom"
              : "Acompanhamento"}
          </p>
          <h1>
            {perfil.papel === "editor" ? "Fila de pautas" : "Minhas pautas"}
          </h1>
          <p className="ajuda">
            {perfil.papel === "editor"
              ? "Prazos mais próximos primeiro. Antecedência de eventos é avaliada separadamente."
              : perfil.papel === "jornalista"
                ? "Briefings e publicações das pautas atribuídas a você."
                : "Acompanhe suas sugestões e responda às solicitações da Secom."}
          </p>
        </div>
        {["secretaria", "editor"].includes(perfil.papel) && (
          <Link className="botao" href="/sistema/nova">
            + Nova pauta
          </Link>
        )}
      </div>
      <ListaPautas
        pautas={pautas}
        secretarias={secretarias}
        hoje={dataLocal(new Date())}
      />
    </>
  );
}

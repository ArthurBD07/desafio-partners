import Link from "next/link";
import { redirect } from "next/navigation";
import { consultarLista } from "@/controllers/consultas";
import { ListaPautas } from "@/components/pautas";
import { PesquisaPautas } from "@/components/pesquisa-pautas";
import { Icone } from "@/components/icones";
import { dataLocal } from "@/models/prazos";
import type { ParametrosPesquisa } from "@/models/pesquisa";
export default async function Lista({
  searchParams,
}: {
  searchParams: Promise<ParametrosPesquisa>;
}) {
  const { perfil, pautas, secretarias, total, filtros } = await consultarLista(
    await searchParams,
  );
  if (perfil.papel === "gestor") redirect("/sistema/painel");
  const filtrando = Boolean(filtros.q || filtros.status);
  return (
    <>
      <div className="titulo-pagina">
        <div>
          <p className="sobretitulo">
            {perfil.papel === "editor"
              ? "ACOMPANHAMENTO EDITORIAL"
              : "ACOMPANHAMENTO"}
          </p>
          <h1>
            {perfil.papel === "editor" ? "Fila de pautas" : "Minhas pautas"}
            <span className="total-titulo">{total}</span>
          </h1>
          <p className="ajuda">
            {perfil.papel === "editor"
              ? "Avalie as sugestões e encaminhe as próximas matérias."
              : perfil.papel === "jornalista"
                ? "Briefings e publicações das pautas atribuídas a você."
                : "Envie sugestões e acompanhe as respostas da Secom."}
          </p>
        </div>
        {["secretaria", "editor"].includes(perfil.papel) && (
          <Link className="botao" href="/sistema/nova">
            <Icone nome="mais" />
            Nova pauta
          </Link>
        )}
      </div>
      <section className="painel-lista" aria-label="Pesquisa e pautas">
        <PesquisaPautas filtros={filtros} />
        <div className="lista-contexto" aria-live="polite">
          <p>
            {filtrando ? (
              <>
                <strong>{pautas.length}</strong>{" "}
                {pautas.length === 1
                  ? "pauta encontrada"
                  : "pautas encontradas"}
                {filtros.q && (
                  <>
                    {" "}
                    para <strong>“{filtros.q}”</strong>
                  </>
                )}
              </>
            ) : (
              <>
                <strong>{total}</strong>{" "}
                {total === 1 ? "pauta disponível" : "pautas disponíveis"}
              </>
            )}
          </p>
          <span>
            {perfil.papel === "editor"
              ? "Ordenadas pelo prazo da Secom"
              : "Acesso conforme seu perfil"}
          </span>
        </div>
        <ListaPautas
          pautas={pautas}
          secretarias={secretarias}
          hoje={dataLocal(new Date())}
          filtrando={filtrando}
        />
      </section>
      <p className="nota-lista">
        <Icone nome="relogio" />O prazo da Secom fica pausado enquanto a pauta
        aguarda resposta da secretaria.
      </p>
    </>
  );
}

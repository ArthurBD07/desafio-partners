import { redirect } from "next/navigation";
import { consultarLista } from "@/controllers/consultas";
import { FormPauta } from "@/components/formularios";
export default async function Nova() {
  const { perfil, secretarias } = await consultarLista();
  if (!["secretaria", "editor"].includes(perfil.papel)) redirect("/sistema");
  return (
    <>
      <div className="titulo-pagina">
        <div>
          <p className="sobretitulo">Novo envio</p>
          <h1>Conte a sua pauta</h1>
          <p className="ajuda">
            Reúna as informações que a equipe precisa para avaliar e escrever.
          </p>
        </div>
      </div>
      <section className="cartao formulario">
        <FormPauta
          secretarias={secretarias}
          editor={perfil.papel === "editor"}
        />
      </section>
    </>
  );
}

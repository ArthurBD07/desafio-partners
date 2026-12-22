import { redirect } from "next/navigation";
import { consultarLista } from "@/controllers/consultas";
import { FormPauta } from "@/components/formularios";
import Link from "next/link";
import { Icone } from "@/components/icones";
export default async function Nova() {
  const { perfil, secretarias } = await consultarLista();
  if (!["secretaria", "editor"].includes(perfil.papel)) redirect("/sistema");
  return (
    <>
      <div className="titulo-pagina">
        <div>
          <Link href="/sistema" className="voltar">
            <Icone nome="voltar" /> Voltar às pautas
          </Link>
          <h1>Nova pauta</h1>
          <p className="ajuda">
            Reúna as informações que a equipe precisa para avaliar e escrever.
          </p>
        </div>
      </div>
      <div className="nova-layout">
        <section className="cartao formulario">
          <div className="formulario-titulo">
            <h2>Informações da sugestão</h2>
            <p className="ajuda">
              Os campos obrigatórios estão identificados no formulário.
            </p>
          </div>
          <FormPauta
            secretarias={secretarias}
            editor={perfil.papel === "editor"}
          />
        </section>
        <aside className="orientacao-formulario">
          <h2>Antes de enviar</h2>
          <p>
            Informe o que acontece, quem será atendido e por que a informação
            interessa à população.
          </p>
          <div>
            <Icone nome="relogio" />
            <h3>Eventos</h3>
            <p>
              Envie com 5 dias úteis completos de antecedência. Se não for
              possível, inclua uma justificativa.
            </p>
          </div>
          <div>
            <Icone nome="usuario" />
            <h3>Contato</h3>
            <p>
              Confira o nome do porta-voz e o telefone. A equipe vai usá-los
              para produzir a matéria.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

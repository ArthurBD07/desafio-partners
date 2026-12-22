import Link from "next/link";
export default function NotFound() {
  return (
    <main className="pagina-simples cartao">
      <h1>Pauta indisponível</h1>
      <p>
        O endereço não existe ou esta pauta não está disponível para seu perfil.
      </p>
      <Link className="botao" href="/sistema">
        Voltar ao sistema
      </Link>
    </main>
  );
}

import Link from "next/link";
export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12 text-slate-900">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-sm font-semibold tracking-wide text-teal-800">
          Prefeitura de Lagoa Serena
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Central de pautas da Secom
        </h1>
        <p className="mt-4 leading-relaxed text-slate-600">
          Um espaço para organizar as sugestões das secretarias e acompanhar
          cada pauta até a publicação.
        </p>
        <p className="mt-6 mb-6 text-sm text-slate-600">
          Envie sugestões, acompanhe decisões e encontre o link da matéria
          publicada.
        </p>
        <Link className="botao" href="/entrar">
          Acessar a central →
        </Link>
      </section>
    </main>
  );
}

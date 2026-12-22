"use client";
export default function Error({ reset }: { reset: () => void }) {
  return (
    <section className="cartao" role="alert">
      <h1>Não foi possível carregar esta página</h1>
      <p>
        Confira a conexão e a configuração do Supabase. Se o acesso foi criado
        agora, verifique o vínculo do usuário com um perfil.
      </p>
      <button onClick={reset}>Tentar novamente</button>
    </section>
  );
}

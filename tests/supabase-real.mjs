// Verificação opt-in no Supabase configurado. Não cria usuários nem altera dados de negócio.
import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const senha = process.env.DEMO_PASSWORD;
if (!url || !key || !senha)
  throw new Error(
    "Configure URL, chave pública e DEMO_PASSWORD em .env.local e crie os usuários/seed. Nenhuma verificação real foi executada.",
  );
function cliente() {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
const saude = cliente(),
  obras = cliente(),
  anon = cliente();
try {
  for (const [db, nome] of [
    [saude, "saude"],
    [obras, "obras"],
  ]) {
    const { error } = await db.auth.signInWithPassword({
      email: `${nome}@demo.lagoaserena.test`,
      password: senha,
    });
    assert.equal(error, null, "Login real falhou; confira os usuários demo.");
  }
  const { data: ps, error } = await saude
    .from("pautas")
    .select("id,secretaria_id")
    .limit(1);
  assert.equal(error, null);
  assert.ok(
    ps?.length,
    "É necessária uma pauta da Saúde (execute seed ou envie uma).",
  );
  const p = ps[0];
  const leitura = await obras.from("pautas").select("id").eq("id", p.id);
  assert.equal(leitura.error, null);
  assert.deepEqual(leitura.data, [], "Obras não pode ler Saúde.");
  const eventos = await obras
    .from("eventos_pauta")
    .select("id")
    .eq("pauta_id", p.id);
  assert.equal(eventos.error, null);
  assert.deepEqual(eventos.data, [], "Histórico da Saúde vazou.");
  const publico = await anon.from("pautas").select("id").eq("id", p.id);
  assert.ok(
    publico.error || publico.data?.length === 0,
    "Anônimo não deve ler pautas.",
  );
  // Usar o mesmo valor evita alteração de negócio até se houver uma falha de permissão.
  const perfil = await saude.from("perfis").select("id,papel").single();
  assert.equal(perfil.error, null);
  const gravacao = await saude
    .from("perfis")
    .update({ papel: perfil.data.papel })
    .eq("id", perfil.data.id);
  assert.equal(
    gravacao.error?.code,
    "42501",
    "Gravação direta em perfil deve ser negada por permissão.",
  );
  const decisao = await obras.rpc("decidir_pauta", {
    p_id: p.id,
    p_revisao: 1,
    acao: "arquivamento",
    dados: { texto: "Teste de isolamento: ação deve ser negada." },
  });
  assert.match(
    decisao.error?.message || "",
    /indisponível|Somente o Editor/,
    "Outra secretaria não pode decidir.",
  );
  console.log(
    "Supabase real: logins demo, isolamento de pautas/histórico, anônimo e bloqueios de gravação/decisão verificados.",
  );
} finally {
  await saude.auth.signOut();
  await obras.auth.signOut();
}

import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

export async function bancoTeste() {
  const db = new PGlite();
  // Substitui somente o serviço Auth no banco isolado: as policies e funções são as de produção.
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;`);
  for (const name of [
    "001_estrutura.sql",
    "002_operacoes.sql",
    "003_cadastros.sql",
  ])
    await db.exec(readFileSync(`supabase/${name}`, "utf8"));
  return db;
}

// O adaptador chama o código real. Sem adaptador, este comando falha: nunca
// substituímos a implementação pelo cálculo independente de conferência.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const caminho = process.argv[2];
if (!caminho) {
  console.error('Uso: node quality/executar-contrato.mjs ./caminho/adaptador-real.mjs');
  console.error('É obrigatório fornecer um adaptador que execute o código real.');
  process.exit(2);
}
const { executarCaso } = await import(pathToFileURL(resolve(caminho)).href);
assert.equal(typeof executarCaso, 'function', 'Exporte executarCaso(caso, calendario).');
const dados = JSON.parse(await readFile(new URL('./casos-prazos.json', import.meta.url), 'utf8'));
let falhas = 0;
for (const caso of dados.casos) {
  try {
    const recebido = await executarCaso(structuredClone(caso), structuredClone(dados.calendario));
    // Erros de cobertura devem ser normalizados pelo adaptador de forma explícita.
    // Um erro qualquer de banco, rede ou importação nunca vale como cobertura.
    assert.deepEqual(recebido, 'erro' in caso ? { erro: caso.erro } : caso.esperado);
    console.log(`PASSOU ${caso.id}`);
  } catch (erro) {
    falhas++;
    console.error(`FALHOU ${caso.id}: ${erro instanceof Error ? erro.message : String(erro)}`);
  }
}
console.log(`${dados.casos.length - falhas}/${dados.casos.length} casos passaram contra o adaptador informado.`);
process.exitCode = falhas ? 1 : 0;

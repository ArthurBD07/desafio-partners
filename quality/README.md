# Critérios independentes de validação

Esta pasta foi preparada no Cloud em paralelo à implementação no VS Code.
Não altera a aplicação, a configuração de dependências ou os documentos que o
Codex local está atualizando. Não deve substituir os testes do projeto.

## O que já foi verificado

Os 50 resultados esperados de `casos-prazos.json` foram conferidos com Python
`datetime` e `zoneinfo`, independentemente do código TypeScript e SQL.

```sh
python3 quality/conferir-fixtures.py
```

Resultado observado: **50/50 valores esperados conferidos**. Isso verifica os
exemplos, **não prova que a implementação os atende**. O calendário contém os
22 feriados aprovados para 2026 e 2027. Carnaval e Corpus Christi são úteis.

## Executar contra o código real

O contrato é independente de nomes de funções para poder ser reutilizado tanto
com TypeScript quanto com SQL. Crie um adaptador pequeno que apenas encaminhe
os dados às funções reais e exporte:

```js
export async function executarCaso(caso, calendario) {
  // Encaminhar caso.operacao e caso.entrada à função REAL correspondente.
  // Retornar o resultado real, sem ler caso.esperado.
  // Só normalizar uma exceção específica de calendário para:
  // return { erro: 'COBERTURA' };
  // Qualquer outra exceção deve continuar sendo lançada.
}
```

```sh
node quality/executar-contrato.mjs ./caminho/adaptador-real.mjs
```

O comando retorna erro se faltar adaptador, se uma operação não estiver
implementada ou se qualquer resultado divergir. O adaptador não pode usar o
Python de conferência como substituto da aplicação. Também é possível importar
o JSON diretamente nos testes Vitest e em um executor SQL local.

Operações e semântica:

| Operação | Entrada | Retorno |
| --- | --- | --- |
| `somar_uteis` | `inicio`, `quantidade` | Data ISO do vencimento; exclui início |
| `contar_uteis` | `inicio`, `fim`, `incluir_fim` | Número de datas úteis, exclui início |
| `acumulado` | `periodos` com início/fim | Número total de datas úteis distintas |
| `reenvio` | `inicio`, `acumulado` | Vencimento com `max(1, 2 - acumulado)` |
| `data_local` | `instante` com fuso explícito | Data ISO em America/Sao_Paulo |
| `atrasada` | `vence` (ou null), `instante` | Booleano; vence hoje ainda está no prazo |

`acumulado` recebe somente os períodos em que a pauta esteve com a Secom.
Cabe aos testes de fluxo provar que períodos de devolução e produção não são
incluídos. Os testes aritméticos, sozinhos, não provam isso.

## Revisão de integração e acesso

Use `roteiro-integracao.md` para testar autorização, histórico, concorrência,
indicadores e experiência no celular. Registre commit, ambiente, caso e evidência
antes de marcar como aprovado. Nenhum caso desse roteiro foi executado no
Supabase real durante a preparação desta pasta.

## Como integrar sem sobrescrever o trabalho local

A branch `test/criterios-independentes` adiciona somente esta pasta. O responsável
pela implementação pode comparar e trazer esses arquivos depois de salvar seu
trabalho. Não é necessário substituir arquivos de `models/`, `app/` ou
`supabase/`. Este pacote não contém credenciais nem configurações do Supabase.

# Relatório da frente Cloud

## Escopo e separação do trabalho

Arthur autorizou implementação autônoma no VS Code do Windows e trabalho
complementar no Cloud. O Cloud não controla aquele Windows. Para evitar duas
implementações concorrentes, esta frente publica somente critérios independentes
na pasta `quality/`, sem alterar os documentos e arquivos da aplicação local.

Uma implementação parcial havia sido iniciada em outro diretório Cloud antes de
Arthur solicitar prioridade ao VS Code. Ela não foi commitada, publicada ou
misturada a esta branch. Não é uma versão entregue do sistema.

Base consultada: `67c1b9d47539f930638d2dcad3dfc8024430c16c` da `main`, contendo
AGENTS.md, DECISOES.md e PROGRESSO.md. Nenhuma implementação estava publicada
nessa base.

## Entregue

- `casos-prazos.json`: 50 entradas e resultados esperados para cálculo de dias
  úteis, vencimentos, reenvios, acumulados, limites de cobertura e fuso horário.
- `conferir-fixtures.py`: cálculo independente por Python datetime/zoneinfo para
  conferir os resultados documentados sem reutilizar TypeScript ou SQL.
- `executar-contrato.mjs`: executor reutilizável para comparar os resultados reais
  de um adaptador TypeScript ou SQL com os exemplos.
- `roteiro-integracao.md`: matriz de autorização por API, RLS, transações,
  concorrência, calendário, indicadores, experiência no celular e entrega.
- `README.md`: limites desta verificação e instruções para integração.

## Verificações executadas

Conferência realizada em 21/12/2026, com última consulta do remoto às
20:11 UTC (17:11 em São Paulo):

| Verificação | Resultado observado |
| --- | --- |
| `python3 quality/conferir-fixtures.py` | 50/50 valores esperados conferidos |
| `node --check quality/executar-contrato.mjs` | Sintaxe válida |
| Executor sem adaptador | Recusou execução com código de saída 2 |
| Executor com adaptador deliberadamente inválido e temporário | Rejeitou 50/50 casos, código de saída 1 |
| `git diff --check` | Sem erros de whitespace nas alterações avaliadas |
| Consulta das branches remotas | main e test/criterios-independentes; implementação local ainda não publicada |

O adaptador inválido foi usado exclusivamente para verificar o próprio executor;
não representa a aplicação e não foi versionado.

## O que NÃO foi validado

Não foram executados testes contra a implementação do VS Code. Não foram
validados login, RLS, SQL de produção, transações, telas responsivas, indicadores,
seed, contas demo, lint ou build daquela implementação. Não há credenciais de
Supabase disponíveis nesta frente.

**50/50 resultados esperados conferidos não significa 50 testes aprovados da
aplicação.** O código real precisa executar esses casos e os testes de fluxo.

## Próxima revisão

Quando a implementação for publicada na branch `feat/implementacao-secom`,
comparar os casos com o código real, executar os comandos do projeto e registrar
SHA, ambiente e evidências. As verificações do Supabase real continuam dependendo
de configuração e sessões de teste válidas. Nenhuma falha de credenciais deve ser
registrada como aprovação de autorização.

Os arquivos desta frente podem ser trazidos pela implementação sem substituir
app/, controllers/, models/ ou supabase/. Não fazer merge automático na main.

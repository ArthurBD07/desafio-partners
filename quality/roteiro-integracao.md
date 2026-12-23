# Roteiro de validação do fluxo completo

Estado inicial de TODOS os casos abaixo: **não executado**. Este documento é um
roteiro, não um relatório de aprovação. Utilize um projeto de teste com dados
fictícios e registre o SHA da implementação. Não use dados reais de secretarias.

## Identificação da execução

- Commit testado:
- Data/hora e fuso:
- Ambiente (Postgres local / Supabase / navegador):
- Testador:
- Resultado por caso e evidência:

## Contas e escopo das consultas

Preparar contas de Saúde, Obras, Editor A, Editor B, Jornalista A, Jornalista B e
Gestor. Guardar as sessões separadamente. Nos testes de API, utilizar a chave
publicável e a sessão do usuário; usar `service_role` invalidaria o teste de RLS.

| ID | Ação | Resultado esperado |
| --- | --- | --- |
| A01 | Saúde lista pautas e histórico pelo cliente e pela API | Apenas dados da Saúde |
| A02 | Saúde solicita diretamente o UUID de pauta e evento de Obras | Nenhum dado de Obras; mensagem não revela briefing |
| A03 | Jornalista A lista e tenta acessar pauta de B | Somente pautas atribuídas a A, inclusive encerradas |
| A04 | Editor e Gestor consultam as pautas | Ambos consultam todas; Gestor não grava |
| A05 | Chamada anônima às seis tabelas e RPCs de alteração | Nenhuma leitura de dados ou alteração permitida |
| A06 | Saúde tenta alterar seu perfil, papel ou secretaria pela API | Negado; autorização não depende de metadados editáveis |
| A07 | Tentar INSERT/UPDATE/DELETE direto em pautas e histórico | Negado para todos os perfis da aplicação |
| A08 | Saúde informa outra secretaria, autor, envio, prazo e status no payload | Vínculos e controles não podem ser manipulados |
| A09 | Usuário autenticado tenta chamar funções SQL internas | Somente funções deliberadamente autorizadas são executáveis |
| A10 | Abrir sessão com usuário sem perfil | Acesso negado com orientação útil, sem loop de redirecionamento |

Verificar policies e privilégios separadamente. RLS sem restrição de EXECUTE em
funções SECURITY DEFINER não protege uma RPC que deixa de verificar o papel.
Funções privilegiadas devem usar search_path seguro e não confiar no chamador.

## Fluxo, histórico e concorrência

| ID | Ação | Resultado esperado |
| --- | --- | --- |
| F01 | Enviar com título/contato/local inválidos ou marcador `[telefone]` | Erro na tela e na chamada direta; nenhuma gravação parcial |
| F02 | Enviar evento com exatamente 5 dias úteis completos | Aceito no prazo; exclui envio e evento |
| F03 | Enviar evento com 4 dias úteis, sem/com justificativa | Sem justificativa é rejeitado; com justificativa é aceito com alerta |
| F04 | Editor aprova sem jornalista ou com perfil que não é jornalista | Rejeitado; status e histórico inalterados |
| F05 | Editor devolve com pergunta; Saúde corrige e responde | Pausa, antes/depois registrados e briefing atualizado |
| F06 | Reenviar sem resposta ou fora do status devolvida | Rejeitado também pela API |
| F07 | Na devolução, tentar mudar tipo, canal, secretaria e autoria | Campos fixos permanecem; tentativa não corrompe o registro |
| F08 | Corrigir telefone sem mudar data do evento | Não substitui a avaliação operacional de antecedência |
| F09 | Mudar data do evento com nova antecedência insuficiente | Exige justificativa; avaliação original intacta e nova no histórico |
| F10 | Dois editores decidem a partir da mesma versão | Uma decisão vence; outra recebe conflito, sem dupla transição |
| F11 | Duplo clique/repetição do reenvio ou publicação | Uma transição; tentativa repetida não duplica eventos |
| F12 | Editor arquiva de enviada, devolvida e em produção | Motivo obrigatório; atribuição e primeira resposta preservadas |
| F13 | Arquivar devolvida depois de vários dias | Espera da secretaria não entra no tempo de decisão |
| F14 | Arquivar depois da aprovação | Tempo/mês da decisão e jornalista permanecem os da aprovação |
| F15 | Jornalista A tenta publicar pauta atribuída a B | Rejeitado, mesmo chamando a função diretamente |
| F16 | Publicar com `javascript:`, marcador ou URL inválida | Rejeitado; somente HTTP/HTTPS válido |
| F17 | Publicar corretamente | Link, autoria e instante registrados; Secretaria acessa e copia |
| F18 | Tentar alterar publicada ou arquivada | Rejeitado; não há correção de link ou reabertura nesta versão |

Além da contagem dos eventos, confira a autoria e que uma falha no histórico
reverte também a mudança da pauta (atomicidade). Não altere o relógio do banco
real para testar prazos; utilize fixtures controladas no ambiente de testes.

## Calendário e prazos

Executar os mesmos casos de `casos-prazos.json` em TypeScript e SQL. Conferir
adicionalmente a conexão entre o cálculo e as transições:

| ID | Ação | Resultado esperado |
| --- | --- | --- |
| C01 | Preparar ano faltando um feriado esperado | Versão não é disponibilizada como completa |
| C02 | Alterar/excluir calendário bloqueado ou seus feriados | Negado; inclui inserção de novo feriado em versão bloqueada |
| C03 | Criar versão nova e reenviar uma pauta antiga | Pauta antiga conserva calendario_id e avaliações anteriores |
| C04 | Prazo ou antecedência exige 2028 | Erro de cobertura, sem resultado ou gravação parcial |
| C05 | Envio/reenvio/decisão no mesmo dia e depois em outro útil | Nenhuma data duplicada e saldo correto |
| C06 | Reenvio após passagem atrasada | Mínimo de 1 dia; atraso anterior continua visível |
| C07 | Consulta de pauta enviada após meia-noite em São Paulo | Atraso usa data local, inclusive em sábado/feriado |
| C08 | Consultar acumulado após fim da cobertura | Indisponibilidade explícita, sem mostrar número incompleto |

## Indicadores

| ID | Cenário | Resultado esperado |
| --- | --- | --- |
| I01 | 8 respostas pontuais, 1 tardia, 1 vencida sem resposta e 2 aguardando | 80% (8/10), 2 aguardando separadamente |
| I02 | Responder tardiamente à pauta vencida sem resposta de I01 | Continua 80%; omitir resposta não melhora indicador |
| I03 | Enviar em novembro e publicar em dezembro | Envio em novembro; publicação em dezembro |
| I04 | Enviar no fim do mês e vencer no mês seguinte | Primeira resposta agrupada pelo mês do vencimento original |
| I05 | 4 de 6 eventos com antecedência original | 66,7%; alteração posterior não troca essa avaliação |
| I06 | Decisões encerradas com 0, 1, 2 e 5 dias | Média 2, em 4 decisões; abertas ficam fora |
| I07 | Aprovar em novembro e arquivar em produção em dezembro | Decisão continua em novembro, sem duplicação |
| I08 | Sem casos no denominador ou sem decisões | Não mostrar 0% ou média zero como se houvesse casos |
| I09 | Pendência de novembro ao selecionar dezembro | Aparece no resumo de todos os meses, sem somar contagens |
| I10 | Pauta com atraso anterior e nova passagem atrasada | Pode aparecer nos dois grupos; não somá-los |
| I11 | Devolver pauta atualmente atrasada | Sai do atraso atual; atraso encerrado permanece no histórico |
| I12 | Pauta com instante UTC em mês diferente do local | Mês determinado em America/Sao_Paulo |

## Celular, teclado e falhas

Verificar em pelo menos 360×800 e 1440×900. A tabela pode ter rolagem própria,
mas o documento não pode exigir rolagem horizontal para acessar o formulário.

| ID | Ação | Resultado esperado |
| --- | --- | --- |
| U01 | Enviar formulário com erro de validação e falha de rede | Dados preservados, erro legível, nova tentativa possível |
| U02 | Navegar login, formulário e decisões só por teclado | Foco visível, rótulos e ordem de navegação coerente |
| U03 | Ler estados sem distinguir cores | Status, atraso e pausa também expressos por texto |
| U04 | Usar perfis diferentes e tentar rotas não autorizadas | Proteção no servidor, além de ocultar os botões |
| U05 | Tela vazia, carregando e erro de carregamento | Estados úteis; não confundir erro com ausência de pautas |
| U06 | Copiar/compartilhar link em navegador sem API de compartilhar | Alternativa de copiar ou abrir disponível |
| U07 | Logout e acesso direto à URL protegida | Sessão encerrada; redirecionamento ao login |
| U08 | Conteúdo contendo tags HTML no briefing | Renderizado como texto; não executa HTML inserido |

## Entrega

- Executar instalação reproduzível (`npm ci`), lint, typecheck, testes e build.
- Conferir `.env` fora do Git; `.env.example` sem credenciais.
- Confirmar seed com aproximadamente 60 pautas, 12 secretarias e autores válidos.
- Testar as cinco contas demo reais, sem simular login ou desativar RLS.
- Documentar a impossibilidade de corrigir o link após publicação.
- Registrar todo caso bloqueado por falta de credenciais como **não executado**.
- Compartilhar commit, comandos e evidências; não apenas “funcionou aqui”.

# Decisões do projeto

## 21/12/2026 — MVC adaptado ao Next.js, sem camadas extras

**Decisão:** organizar a aplicação em Views, Controllers e Models, aproveitando o App Router e as Server Actions do Next.js. Esta é uma escolha do planejamento; o enunciado não exige arquitetura ou tecnologia específica.

**Justificativa:** separar apresentação, tratamento das solicitações e regras de negócio de forma simples, fácil de revisar e explicar na entrevista. Evitar camadas adicionais reduz a complexidade e o trabalho de manutenção dentro do prazo do desafio.

**Separação de responsabilidades:**
- **View (`app/` e `components/`):** apresenta as informações e recebe as interações do usuário. Não consulta o Supabase diretamente.
- **Controller (`controllers/`):** contém Server Actions que verificam a sessão, validam os dados recebidos e chamam os Models.
- **Model (`models/`):** concentra regras de negócio e acesso ao Supabase. Os módulos que acessam o banco executam apenas no servidor.
- **Prazos (`models/prazos.ts`):** concentra os cálculos de prazo em funções independentes do banco e testáveis com Vitest. Fila e painel utilizam o mesmo cálculo para evitar resultados divergentes.

**Segurança:** RLS em todas as tabelas e funções transacionais para mudanças de status continuam obrigatórios. Os Models chamam essas funções, que conferem papel e status atual e registram o evento na mesma transação. A verificação da sessão nos Controllers não substitui as permissões no banco. As views SQL continuam usando `security_invoker`; são diferentes das Views de apresentação do MVC.

**Situação:** decisão documentada, ainda sem implementação. Nenhuma dependência foi instalada e nenhuma funcionalidade foi criada nesta etapa.

## 21/12/2026 — Telas essenciais e experiência de uso

Proposta aprovada por Arthur. O acesso encaminha cada usuário à tela principal do seu perfil. Os detalhes concentram briefing e histórico para evitar informações espalhadas.

### Secretaria — celular primeiro

Fluxo: Minhas pautas → Nova pauta → Detalhe da pauta.

- **Minhas pautas:** apenas pautas da própria secretaria, com título, status e data de envio; destaque para devolvidas que exigem resposta e botão “Nova pauta”.
- **Nova pauta:** título, descrição, porta-voz e telefone; para eventos, data e local. Se faltar antecedência, explicar a regra e exigir justificativa, permitindo o envio.
- **Detalhe:** briefing atual, status e histórico com datas; pergunta da Secom, motivo de arquivamento ou link da publicação, conforme o status. Em devolução, corrigir campos e responder em um único reenvio. Na publicação, copiar/compartilhar o link.
- Formulário em uma coluna, rótulos visíveis, erros próximos aos campos e preservação dos dados preenchidos quando o envio falhar.

Benefício: centralizar sugestões, reduzir informações incompletas e permitir acompanhar decisões e compartilhar a publicação sem ligar para a Secom.

### Editor — clareza dos prazos

Fluxo: Fila de pautas → Detalhe e decisão → Fila atualizada.

- **Fila:** título, secretaria, data de envio e vencimento da resposta; ordenação pelo prazo de atendimento, com atrasadas primeiro. Usar textos como “Atrasada desde 21/12”, “Vence hoje” e “Vence em 23/12”, sem depender apenas de cores. Devolvidas ficam identificadas como “Aguardando secretaria — prazo pausado”.
- **Detalhe e decisão:** briefing completo, contato, dados do evento, canal, justificativa de envio fora do prazo e histórico. Distinguir vencimento, primeira resposta e tempo acumulado com a Secom. Aprovar exige jornalista; devolver exige pergunta; arquivar exige motivo.
- **Registrar pauta pela secretaria:** mesmos campos obrigatórios do envio, acrescidos da secretaria de origem e canal de recebimento. O histórico identifica o editor que registrou.
- Distinguir o prazo de resposta da Secom da antecedência do evento. Após reenvio, aplicar o saldo dos 2 dias úteis, com mínimo de 1, sem contar o período devolvido.

Benefício: substituir o controle em planilha, reunir o briefing e tornar visíveis pendências, prazos e responsabilidades.

### Jornalista

Fluxo: Minhas pautas → Detalhe → Registrar publicação no próprio detalhe.

- **Minhas pautas:** apenas as atribuídas ao jornalista, com título, secretaria, status e data do evento, quando houver.
- **Detalhe:** briefing atualizado, porta-voz, telefone e histórico; ação “Registrar publicação” para pauta em produção.
- **Publicação:** informar link, validar e confirmar; após salvar, apresentar status “Publicada” e link.

Benefício: identificar atribuições e consultar todas as informações para escrever numa tela. Notificações ficam para depois; na primeira versão, o jornalista consulta o sistema.

### Gestor

- **Painel mensal:** seleção de mês, totais e tabela por secretaria com enviadas, publicadas, percentual de primeira resposta no prazo, percentual de “Eventos com antecedência no envio original”, atrasadas e tempo médio com a Secom.
- Explicação curta de cada indicador e quantidade junto do percentual, como “8 de 10 — 80%”. Sem casos aplicáveis, mostrar “Sem casos no período”.
- “Eventos com antecedência no envio original” considera somente a avaliação preservada do primeiro envio. Mudanças posteriores da data geram avaliação operacional separada e alerta se faltar antecedência; não reescrevem esse indicador. O histórico preserva ambas as avaliações.
- Datas de referência, denominadores, atrasos e tempo médio definidos na decisão “Indicadores mensais e pendências atuais” abaixo; a pendência inicial foi resolvida.

Benefício: apoiar a prestação de contas mensal sem montar os números manualmente.

### Estados e confirmações comuns

- Indicar carregamento; durante o salvamento, desabilitar o botão para evitar repetição.
- Explicar listas vazias; oferecer “Nova pauta” para a Secretaria e informar ausência de atribuições para o Jornalista.
- Em erros, usar linguagem simples, preservar os campos e permitir nova tentativa. Só mostrar sucesso após confirmação do servidor.
- Envio, resposta e publicação recebem retorno visível após salvar. Aprovação, devolução e arquivamento mostram os dados da decisão antes da confirmação.
- Se outro editor já tiver decidido, informar a atualização e solicitar revisão dos dados atuais.

Busca e filtros adicionais e rascunho automático foram apenas sugeridos: não foram incluídos no escopo aprovado. Notificações, integrações com WhatsApp/e-mail e anexos continuam para depois.

## 21/12/2026 — Correções e reenvio durante a devolução

**Decisão:** a secretaria corrige o briefing e responde à pergunta do editor em um único reenvio, somente no status `devolvida`. O jornalista recebe o briefing atualizado, com as versões anteriores disponíveis no histórico.

### Campos editáveis e fixos

- **Editáveis em `devolvida`:** título, descrição, porta-voz, telefone e, para eventos, data, local e justificativa de envio fora do prazo.
- **Fixos para a secretaria após o envio:** tipo da pauta (evento ou não), secretaria de origem, autor, canal, datas de controle e jornalista responsável.
- Em `enviada`, `em_producao`, `publicada` e `arquivada`, a secretaria apenas consulta os dados.

### Validação e histórico transacional

A resposta à pergunta é obrigatória. O reenvio executa novamente todas as validações: campos obrigatórios, telefone válido, rejeição de marcadores como `[telefone]` e regras de evento.

Uma única transação salva as correções, a resposta, a identificação de quem reenviou, a data, os valores anteriores e novos de cada campo alterado e a mudança de `devolvida` para `enviada`. Se qualquer parte falhar, nenhuma dessas mudanças é efetivada. O envio inicial preserva os dados originais no histórico; o detalhe apresenta os dados atuais, sem duplicar a pauta.

### Preservação do envio e da primeira resposta

A data do envio original não muda. A primeira aprovação, devolução ou decisão de arquivamento continua sendo a primeira resposta, com data e avaliação de cumprimento do prazo preservadas. O reenvio não cria outra primeira resposta e não reinicia esses indicadores.

O controle do tempo com a Secom retoma o saldo dos 2 dias úteis, com mínimo de 1 dia útil. O intervalo em `devolvida` permanece descontado.

### Antecedência após mudança da data do evento

Se a data do evento mudar, recalcular os 5 dias úteis entre a data do reenvio e a nova data do evento, sem contar os dois dias. Se faltar antecedência, exigir justificativa e sinalizar “fora do prazo” como alerta operacional, permitindo o reenvio. Se a data não mudar, correções em outros campos não provocam recálculo da antecedência.

Preservar no histórico a avaliação do envio original e cada reavaliação posterior, incluindo as datas usadas, a quantidade de dias úteis e o resultado. O painel usa o nome **“Eventos com antecedência no envio original”**: seu resultado original é imutável. A avaliação posterior serve à operação e não substitui esse resultado.

**Exemplo:** a Saúde envia em 01/12/2026 um evento para 10/12: há 6 dias úteis entre as datas, dentro do prazo. O editor devolve em 02/12, que permanece como primeira resposta no prazo. Em 03/12, a secretaria corrige o telefone, muda o evento para 09/12 e responde. Há apenas 3 dias úteis entre o reenvio e a nova data: exige justificativa e gera alerta operacional. O briefing fica atualizado; o histórico registra autor, alterações e as duas avaliações. O indicador original permanece dentro do prazo.

**Situação:** telas e regra de devolução aprovadas e documentadas; implementação e testes funcionais ainda não realizados.

## 21/12/2026 — Arquivamento e encerramento das pautas

**Decisão aprovada:** somente o Editor pode arquivar uma pauta, a partir dos status `enviada`, `devolvida` ou `em_producao`, sempre com motivo obrigatório. `publicada` e `arquivada` são estados encerrados nesta versão: não permitem novas alterações ou reabertura.

**Consulta e atribuição:** a Secretaria de origem vê o motivo do arquivamento. Quando houver jornalista atribuído, a atribuição permanece, garantindo que ele continue consultando a pauta arquivada, seu histórico e o motivo. Arquivar não remove o vínculo do jornalista.

**Histórico e transação:** a mudança para `arquivada` e o registro do autor, data, motivo e status anterior e novo no histórico acontecem na mesma transação. A função no banco verifica o papel de Editor e o status atual; não basta ocultar o botão na interface.

**Primeira resposta:** se já houver primeira resposta, preservar sua data, tipo e avaliação de prazo. Se ainda não houver, o arquivamento é a primeira resposta e deve registrá-la com sua avaliação na mesma transação.

**Tempo de decisão da Secom:**

- Ao arquivar em `enviada`, encerrar o período ativo com a Secom e preservar os períodos anteriores, descontando devoluções.
- Ao arquivar em `devolvida`, não acrescentar o intervalo em que a pauta ficou com a Secretaria. Esse tempo não conta contra a Secom.
- Ao arquivar em `em_producao`, preservar o registro de aprovação e o tempo de decisão encerrado naquela aprovação. O tempo de produção entre a aprovação e o arquivamento não é acrescentado ao tempo de decisão da Secom.

**Justificativa:** permitir encerrar pautas que perderam sentido mesmo após a atribuição, mantendo a explicação acessível aos envolvidos e sem distorcer os indicadores de resposta e decisão.

**Limitação desta versão:** ainda não é possível corrigir o link de uma pauta publicada. O link precisa ser conferido antes da confirmação da publicação, pois `publicada` fica encerrada.

**Situação:** regra documentada; sem implementação ou validação funcional nesta etapa. Esta aprovação resolve o ponto pendente sobre os status que permitem arquivamento; não representa aprovação integral da proposta de modelagem do banco nem das demais suposições pendentes.

## 21/12/2026 — Contagem do tempo com a Secom por datas úteis

**Decisão aprovada:** contar datas úteis inteiras, sem frações de horas, no fuso `America/Sao_Paulo` e sem horário comercial. Esta regra detalha a contagem antes pendente; a etapa 1 continua em andamento.

### Períodos e datas contabilizadas

- Cada período com a Secom começa no envio ou reenvio e termina na devolução, aprovação ou arquivamento.
- Excluir a data do envio/reenvio. Incluir a data da devolução ou decisão se útil e posterior ao início do período.
- Uma mesma data útil nunca é contada duas vezes para a mesma pauta. Devolução e reenvio no mesmo dia não duplicam nem retiram um dia já contabilizado.
- Se envio, devolução e reenvio ocorrerem na mesma data, o acumulado permanece 0.
- Durante `devolvida`, não acrescentar dias. Arquivar enquanto devolvida não faz esse intervalo entrar na conta.
- A aprovação encerra definitivamente o tempo de decisão. Arquivamento posterior em produção preserva aprovação e acumulado, sem incluir o tempo de produção. Sem aprovação, o arquivamento encerra o acumulado.
- Na consulta durante um período ativo, contar as datas úteis até a data local da consulta, inclusive. Apresentar o total como “dias úteis contabilizados”, não como duração de períodos completos de 24 horas.

### Saldo e novo vencimento

No reenvio, somar os dias úteis já contabilizados nos períodos anteriores. O saldo é o maior valor entre 0 e (2 menos esse acumulado). O prazo concedido é o maior valor entre o saldo e 1 dia útil, contado a partir do próximo dia útil após o reenvio.

| Acumulado antes do reenvio | Saldo dos 2 dias | Prazo concedido |
|---:|---:|---:|
| 0 | 2 | 2 dias úteis |
| 1 | 1 | 1 dia útil |
| 2 | 0 | 1 dia útil |
| 3 ou mais | 0 | 1 dia útil |

O mínimo vale em cada reenvio, inclusive se a pauta já estava atrasada. É uma oportunidade operacional de resposta, não uma reposição do orçamento original. Não reduzir o acumulado nem apagar atrasos. O acumulado pode ultrapassar 2 dias mesmo se a decisão respeitar o novo vencimento.

### Primeira resposta, fila e acumulado

- **Primeira resposta:** primeira aprovação, devolução ou decisão de arquivamento. Seu vencimento vem do envio original e nunca muda. Preservar data, tipo e avaliação de cumprimento.
- **Vencimento atual da fila:** limite da passagem atual pela Secom. Durante a devolução, mostrar “Aguardando secretaria — prazo pausado”, preservar o vencimento anterior no histórico e calcular um novo somente no reenvio.
- **Tempo acumulado de decisão:** soma dos dias úteis dos períodos com a Secom, excluindo devoluções e produção, encerrada na aprovação ou arquivamento conforme as regras anteriores.

Preservar o vencimento e a data de encerramento de cada passagem pela fila, permitindo identificar se houve atraso. A passagem fica atrasada se seu vencimento terminar enquanto estiver `enviada`. Um novo vencimento não altera essa avaliação nem a da primeira resposta. Exemplo de apresentação: “Vence em 30/12 — houve atraso anterior”.

### Horários, dias não úteis e limitação

Envio às 08h ou às 23h59 da mesma data local produz o mesmo vencimento. O prazo termina ao fim da data de vencimento em São Paulo; a partir da meia-noite seguinte está atrasado. Não há corte de horário comercial.

Sábados, domingos e feriados definidos no projeto não contam. Envio ou reenvio nesses dias começa a consumir prazo no próximo dia útil. Decisão em dia não útil encerra o período sem acrescentar aquele dia. Manter horários para ordenar o histórico e verificar o instante das ações.

**Limitação aprovada:** a contagem usa datas inteiras e não mede horas efetivas de trabalho. Uma decisão no mesmo dia do envio pode contabilizar 0; uma decisão logo no início de um dia útil posterior pode contabilizar esse dia inteiro. Essa simplificação deve ser explicada junto do indicador e não apresentada como duração exata em horas.

### Critérios para os futuros testes

Datas abaixo em 2026 e interpretadas em `America/Sao_Paulo`. São resultados esperados aprovados, ainda sem testes implementados ou executados.

| Caso de primeira resposta preservado | Datas úteis contadas | Vencimento esperado |
|---|---|---|
| Envio em 21/12 | 22 e 23/12 | 23/12/2026 |
| Envio em 24/12 | 28 e 29/12; 25/12 é feriado | 29/12/2026 |
| Envio em 11/09 | 15 e 16/09; 14/09 é feriado municipal | 16/09/2026 |

| Fluxo | Resultado esperado |
|---|---|
| Envio 21/12; devolução 22/12; reenvio 23/12; aprovação 24/12 | Primeiro período: 1 dia; saldo: 1; novo vencimento: 24/12; segundo período: 1 dia; acumulado final: 2. |
| Envio 21/12; devolução e reenvio 22/12; aprovação 23/12 | 22/12 conta uma vez; novo vencimento: 23/12; acumulado final: 2. |
| Envio, devolução e reenvio 21/12 | Acumulado: 0; saldo: 2; novo vencimento: 23/12. |
| Envio 21/12; devolução 24/12; reenvio 29/12; aprovação 30/12 | Primeira resposta atrasada, vencida em 23/12; acumulado anterior: 3; prazo mínimo: 1; novo vencimento: 30/12; acumulado final: 4; atraso anterior preservado. |
| Envio 21/12; devolução 22/12; arquivamento em devolvida 29/12 | Acumulado final: 1; intervalo devolvido excluído. |
| Envio 21/12; aprovação 23/12; arquivamento em produção 30/12 | Acumulado final permanece 2; aprovação e primeira resposta preservadas; produção excluída. |

**Situação:** regra e critérios aprovados e documentados. Cálculo, persistência e interface ainda não implementados nem validados funcionalmente.

## 21/12/2026 — Indicadores mensais e pendências atuais

**Decisão aprovada:** o painel apresenta resultados de cada mês atualizados até a consulta, com “Atualizado em…”. Não representa uma fotografia congelada no encerramento do mês. Pautas que ainda estão pendentes podem mudar os resultados depois; as avaliações originais e os atrasos anteriores permanecem preservados.

Todas as datas são interpretadas em `America/Sao_Paulo`. As definições valem para os totais e para cada secretaria. Cada indicador deve apresentar uma explicação curta de sua data de referência; os indicadores não necessariamente consideram o mesmo conjunto de pautas.

### Definições, casos pendentes e denominadores

| Indicador | Data que determina o mês | Casos e cálculo | Tratamento de pendências |
|---|---|---|---|
| Pautas enviadas | Envio original | Contar uma vez cada pauta originalmente enviada no mês, em qualquer status. Reenvios não são novos envios. Não é percentual. | Pautas sem resposta ou decisão final continuam incluídas. |
| Pautas publicadas | Registro da publicação no sistema | Contar pautas marcadas como `publicada` no mês, mesmo se enviadas em meses anteriores. Sem informar data retroativa de publicação. Não é percentual. | Pautas ainda sem publicação ficam fora. |
| Percentual de primeira resposta no prazo | Vencimento original da primeira resposta | Numerador: pautas com primeira resposta no prazo. Denominador: pautas com vencimento original no mês que já receberam primeira resposta ou cujo prazo original já terminou. | Vencidas sem resposta entram no denominador como descumprimento. Sem resposta ainda dentro do prazo ficam fora temporariamente e aparecem separadamente como “Aguardando resposta, dentro do prazo”. Uma resposta posterior atrasada não melhora o resultado. |
| Eventos com antecedência no envio original | Envio original | Numerador: eventos enviados no mês com pelo menos 5 dias úteis de antecedência na avaliação original. Denominador: todas as pautas de evento originalmente enviadas no mês. | Inclui devolvidas, arquivadas e sem resposta ou decisão. Mudanças posteriores da data geram avaliação operacional separada e não alteram o indicador original; ambas ficam no histórico. |
| Pautas atrasadas atualmente | Envio original | Entre as pautas originalmente enviadas no mês, contar as que estão agora em `enviada` com vencimento atual ultrapassado. Não é percentual. | Inclui pendentes vencidas, com ou sem primeira resposta anterior. Devolvidas, em produção, publicadas e arquivadas ficam fora do atraso atual. |
| Tempo médio de decisão com a Secom | Encerramento da decisão: aprovação ou, sem aprovação, arquivamento | Somar os dias úteis contabilizados das decisões encerradas no mês e dividir pela quantidade dessas decisões. Incluir tempos iguais a zero e informar a quantidade considerada. | Excluir `enviada` e `devolvida`, pois a decisão ainda está em andamento. Arquivamento após aprovação mantém o tempo e o mês da aprovação, sem nova contagem e sem incluir produção. |

O denominador da primeira resposta pode incluir resposta já registrada antes de seu vencimento, desde que esse vencimento pertença ao mês selecionado. Não usar o mês da resposta para esse indicador. Uma pauta vencida sem resposta já conta como descumprimento, impedindo que a ausência de resposta melhore artificialmente o percentual.

O tempo médio usa dias úteis contabilizados conforme a regra aprovada, não horas efetivas de trabalho. A publicação pode ser posterior ao encerramento da decisão e não muda o mês dessa decisão.

### Atraso atual e atrasos anteriores

Entre as pautas originalmente enviadas no mês, apresentar separadamente:

- **Atrasadas atualmente:** status `enviada` e vencimento da passagem atual ultrapassado.
- **Com atraso anterior registrado:** pelo menos uma passagem pela fila já encerrada após seu vencimento. Contar cada pauta uma vez nesse grupo, mesmo que tenha mais de uma passagem atrasada ou agora esteja dentro de novo prazo, devolvida, aprovada ou encerrada.

Uma pauta pode aparecer nos dois grupos. As contagens não devem ser somadas. Durante a devolução, mostrar “Aguardando secretaria — prazo pausado”: não há atraso atual, mas atrasos anteriores continuam registrados. A avaliação da primeira resposta também permanece independente e preservada.

### Pendências atuais — todos os meses

Mostrar um resumo separado com o nome **“Pendências atuais — todos os meses”** e a quantidade total de pautas em `enviada` cujo vencimento atual já foi ultrapassado, sem restringir o mês do envio original.

Exibir a explicação **“Não segue o filtro mensal”**. Esse total pode conter pautas já incluídas nas contagens mensais; não somá-lo a elas. O resumo evita esconder pendências antigas quando o gestor seleciona um mês recente. Pautas devolvidas ficam fora desse total, pois o prazo está pausado.

### Ausência de casos e apresentação

| Situação | Apresentação |
|---|---|
| Nenhum envio, publicação, atraso ou pendência atual | 0 |
| Nenhum caso elegível para o denominador de um percentual | “Sem casos aplicáveis”, sem mostrar 0% |
| Existem eventos, mas nenhum com antecedência suficiente | “0% — 0 de N” |
| Nenhuma decisão encerrada no mês | “Sem decisões encerradas”, sem mostrar média zero |
| Existem decisões encerradas e todos os tempos são zero | “0 dias úteis contabilizados”, com a quantidade de decisões |

Mostrar quantidades junto dos percentuais e quantidade de decisões junto da média. Para a primeira resposta, exemplo: “80% — 8 de 10; mais 2 aguardando resposta, dentro do prazo”.

### Exemplo numérico e resultados esperados

Exemplo ilustrativo de uma consulta ao painel de dezembro, sem representar uma fotografia do encerramento do mês. Os casos abaixo são critérios documentados para futura verificação, ainda sem implementação ou testes executados.

| Indicador | Casos considerados | Resultado esperado |
|---|---|---|
| Enviadas | 12 envios originais em dezembro | 12 |
| Publicadas | 5 registros de publicação em dezembro; 2 dessas pautas foram enviadas em novembro | 5 |
| Primeira resposta | 10 casos elegíveis com vencimento em dezembro: 8 respondidos no prazo, 1 respondido tarde e 1 vencido sem resposta; outros 2 ainda aguardam dentro do prazo | 80% — 8 de 10; mais 2 aguardando dentro do prazo |
| Antecedência original | 6 pautas de evento enviadas em dezembro; 4 originalmente com antecedência suficiente | 66,7% — 4 de 6 |
| Atrasos mensais | Entre as 12 enviadas, 2 atrasadas agora e 3 com atraso anterior; uma pauta aparece nos dois grupos | 2 atuais; 3 com atraso anterior; não somar os grupos |
| Tempo médio | 4 decisões encerradas em dezembro, com 0, 1, 2 e 5 dias úteis contabilizados | 2 dias úteis em média — 4 decisões |
| Pendências atuais — todos os meses | As 2 atrasadas atuais de envios de dezembro e mais 3 atrasadas atuais de envios anteriores | 5; não segue o filtro mensal; não somar às contagens mensais |

Se a pauta vencida sem primeira resposta receber resposta atrasada, o percentual continua 80% nesse exemplo. Se uma das 2 atrasadas atuais de dezembro for devolvida, o atraso atual mensal cai para 1 e o resumo de todos os meses cai para 4; a passagem encerrada atrasada permanece no histórico. Esses resultados atualizados não reconstituem a situação no último dia do mês selecionado.

**Situação:** definições e ajuste de pendências aprovados e documentados. Resolvida a pendência das datas de referência e dos conceitos de atrasadas e tempo médio. Modelagem do banco e demais suposições ainda dependem de revisão; a etapa 1 não foi encerrada.

## 21/12/2026 — Consolidação da etapa 1: banco, calendário e segurança

Esta consolidação reúne a modelagem final e as escolhas aprovadas, complementando as decisões anteriores sobre telas, devolução, arquivamento, contagem e indicadores. Substitui a proposta inicial de cinco tabelas por seis tabelas e esclarece que o módulo único de prazos se refere à aplicação: o banco mantém implementação equivalente e é a autoridade dos resultados persistidos. As pendências de planejamento citadas nas situações históricas anteriores ficam resolvidas por esta consolidação, sujeita à revisão final de Arthur.

### Modelagem final das seis tabelas

Os nomes abaixo expressam os campos principais; tipos SQL, índices e nomes finais das funções serão definidos durante a implementação, sem mudar as responsabilidades aprovadas.

| Tabela | Campos principais | Relacionamentos e restrições |
|---|---|---|
| `secretarias` | `id`, `nome` único | Cadastro inicial com 12 secretarias. Uma secretaria tem vários perfis e pautas. |
| `perfis` | `id` do usuário, `nome`, `papel`, `secretaria_id` | Um perfil por usuário do Supabase Auth. Secretaria obrigatória para papel Secretaria e vazia nos demais. Senhas ficam no Auth; o e-mail serve para vincular os demos na preparação, não como chave dos relacionamentos. |
| `pautas` | `id`, `secretaria_id`, `autor_id`, `canal`, `tipo`, `titulo`, `descricao`, `porta_voz`, `telefone`, `data_evento`, `local_evento`, `justificativa`, `status`, `jornalista_id`, `link_publicacao`, `calendario_id`; controles detalhados abaixo | Secretaria, autor e jornalista referenciam seus cadastros; calendário obrigatório. Evento exige data/local. Aprovação exige perfil de Jornalista. Atribuição preservada no arquivamento e sem reatribuição nesta versão. |
| `eventos_pauta` | `id`, `pauta_id`, `autor_id`, `tipo`, `texto`, `ocorrido_em`, `status_anterior`, `status_novo`, `detalhes` estruturados | Muitos eventos para uma pauta. Tipos: envio, devolução, reenvio, aprovação, arquivamento e publicação. Registros imutáveis para usuários, sem edição ou exclusão. Estrutura dos detalhes validada por tipo da ação. |
| `calendarios` | `id`, `versao` única, `ano_inicial`, `ano_final`, `preparado_em`, `bloqueado_em` | Cobertura contínua de anos inteiros, com início não posterior ao fim. Datas de preparo/bloqueio inicialmente vazias. Uma versão tem vários feriados e pode ser usada por várias pautas. Só preparada e bloqueada pode ser usada. |
| `feriados` | `calendario_id`, `data`, `nome` | Data única dentro de cada calendário e dentro de sua cobertura. Sem linhas de controle: preparação e cobertura pertencem a `calendarios`. |

Manter relacionamentos sem exclusão em cascata que apague histórico, perfis referenciados ou calendários utilizados. Não oferecer exclusão de pautas ou administração de usuários na aplicação desta versão.

### Pauta atual, controles preservados e histórico

`pautas` apresenta o briefing atual e os seguintes controles mantidos exclusivamente pelas operações do banco:

- `enviada_em` e `primeira_resposta_vence_em`: envio original e vencimento original, imutáveis após criação.
- `primeira_resposta_em`, `primeira_resposta_tipo` e `primeira_resposta_no_prazo`: inicialmente vazios, preenchidos uma única vez na primeira aprovação, devolução ou decisão de arquivamento. Não gravar uma resposta fictícia quando o prazo vencer sem resposta; esse descumprimento é identificado na consulta.
- `periodo_secom_iniciado_em` e `fila_vence_em`: início e vencimento da passagem ativa. Devolução preserva os valores anteriores no histórico e deixa a pauta sem prazo ativo; novo vencimento somente no reenvio.
- `aprovada_em`, `arquivada_em`, `publicada_em`: instantes das respectivas ações. Arquivar após aprovação não apaga aprovação nem atribuição.
- `decisao_encerrada_em` e `dias_decisao`: data do encerramento e total final de dias úteis contabilizados, preenchidos na aprovação ou, sem aprovação, no arquivamento. Arquivamento posterior em produção não os substitui.

O histórico é a base dos períodos com a Secom. Enquanto a decisão estiver aberta, o acumulado é calculado a partir desses períodos, incluindo o período ativo até a consulta, sem duplicar datas. Não criar tabela de contagem diária.

O evento de envio preserva uma cópia completa do briefing original e sua avaliação de antecedência. Reenvio registra resposta obrigatória, autor, instante e cada campo alterado com valor anterior e novo. Se a data do evento mudar, registrar nova avaliação operacional. Cada avaliação guarda as datas usadas, dias úteis, resultado e calendário utilizado. Preservar o resultado original e todas as reavaliações.

Cada passagem pela fila preserva início, vencimento, encerramento e avaliação de atraso no histórico. Perguntas, motivos de arquivamento, jornalista escolhido e link publicado ficam associados às respectivas ações. A tela apresenta os valores atuais e permite consultar a sequência histórica.

As regras já aprovadas continuam: corrigir apenas em `devolvida`, tipo e vínculos fixos para a Secretaria, estados finais encerrados, motivo acessível à Secretaria e ao jornalista atribuído, e impossibilidade de corrigir o link depois da publicação.

### Permissões por perfil

| Perfil | Consultas permitidas | Ações permitidas |
|---|---|---|
| Secretaria | Próprio perfil; pautas e histórico da própria secretaria, inclusive registros feitos por editor em seu nome; motivo de arquivamento e publicação | Enviar pauta da própria secretaria; corrigir campos autorizados e responder com reenvio somente em `devolvida`. |
| Editor | Próprio perfil; todas as pautas e históricos; identificação dos jornalistas necessária à atribuição | Registrar pauta em nome de uma secretaria; aprovar e atribuir ou devolver a partir de `enviada`; arquivar de `enviada`, `devolvida` ou `em_producao`, com motivo. |
| Jornalista | Próprio perfil; pautas atribuídas a ele e seus históricos, inclusive publicadas e arquivadas com motivo | Registrar publicação com link somente em `em_producao` e quando atribuído à pauta. |
| Gestor | Próprio perfil; todas as pautas e históricos; painel e pendências atuais | Apenas consulta. |
| Sem autenticação | Nenhum dado das seis tabelas | Apenas acesso ao login. |

Usuários autenticados podem consultar secretarias e calendários disponibilizados com seus feriados. A identificação dos autores acompanha apenas históricos autorizados, sem expor o cadastro geral de perfis. A preparação dos perfis, papéis, vínculos e calendários é administrativa no Supabase, fora das telas desta versão.

RLS em todas as seis tabelas e views SQL com `security_invoker`. Usuários não podem alterar o próprio papel ou secretaria, mesmo pela API. Não conceder gravação direta de pautas ou histórico: as funções autorizadas conferem usuário autenticado, papel, vínculo, atribuição, status e validações de negócio. Não confiar em metadados editáveis pelo usuário para autorização. Identidade do autor e datas de controle vêm do banco. Nunca usar `service_role` no navegador ou versionar `.env`.

### Operações transacionais

| Operação | Mudanças inseparáveis na mesma transação |
|---|---|
| Enviar | Validar dados; definir identidade, secretaria autorizada, instante original e calendário válido; calcular vencimento e antecedência; criar pauta e histórico com briefing original e avaliação. |
| Devolver | Exigir pergunta; encerrar período com a Secom, preservando vencimento e atraso; alterar para `devolvida`, sem prazo ativo; registrar pergunta e histórico; preencher primeira resposta somente se ausente. |
| Reenviar | Exigir resposta, validar todos os campos e cobertura; salvar correções e antes/depois; reavaliar antecedência apenas se a data mudar; retornar a `enviada`, abrir período, calcular saldo e novo vencimento; registrar tudo no histórico sem alterar envio/primeira resposta originais. |
| Aprovar | Validar jornalista; alterar para `em_producao`, atribuir e registrar aprovação; encerrar período e tempo de decisão; registrar histórico e primeira resposta se ausente. |
| Arquivar | Validar Editor, status e motivo; alterar para `arquivada`; registrar autor, instante, motivo e transição. Se estava enviada, encerrar o período ativo; se devolvida, não acrescentar espera da Secretaria; se em produção, preservar aprovação, atribuição e acumulado final. Preservar primeira resposta ou registrá-la se ausente. |
| Publicar | Validar atribuição, status e link; registrar link, instante, status `publicada` e histórico, sem alterar o tempo de decisão já encerrado. |
| Disponibilizar calendário | Validar feriados e cobertura, marcar preparação e bloqueio antes do uso, sem disponibilização parcial. Depois do bloqueio, proteger a versão e todos os feriados contra inserção, alteração ou exclusão. |

Toda operação revalida o estado atual e impede decisões concorrentes sobre a mesma pauta. Se qualquer verificação falhar, nenhuma parte é gravada. Uma segunda tentativa baseada em estado antigo deve informar que a pauta já foi atualizada. Os mecanismos específicos de concorrência serão definidos na implementação.

### Calendário versionado e cobertura

Preparar a versão inicial para 2026 e 2027 completos. Conferir, para cada ano, todos os feriados previstos na seção 6 do AGENTS.md, incluindo 14/09, Sexta-feira Santa em 03/04/2026 e 26/03/2027 e as datas fixas previstas. Carnaval e Corpus Christi contam como úteis por suposição do projeto, salvo coincidência com fim de semana ou outra data não útil. Não inferir cobertura completa apenas pela existência de algumas datas cadastradas.

Validar lista esperada, ausência de duplicatas e datas dentro dos anos cobertos. Verificar os exemplos aprovados nas duas implementações antes de disponibilizar. Congelar a versão antes de qualquer pauta poder utilizá-la: após bloqueio, versão, cobertura e lista de feriados permanecem imutáveis.

No novo envio, o banco escolhe a versão preparada e bloqueada mais recente válida para toda a cobertura necessária à operação. A ordem de disponibilização é determinada pelo bloqueio, com desempate determinístico definido na implementação. O navegador não pode escolher nem sobrescrever `calendario_id`. Sem versão válida, falhar com mensagem clara e sem gravação parcial.

A pauta mantém essa versão em todos os reenvios e cálculos posteriores. Conferir cobertura nas datas de entrada e em cada avanço do cálculo. Por exemplo, envio em 31/12/2027 exige buscar dias úteis em 2028: se a versão cobre só 2026–2027, informar a falta de cobertura e não produzir resultado parcial. Consultas que dependam de cálculo fora da cobertura devem informar indisponibilidade, sem apresentar um número incompleto como válido.

**Limitação aprovada:** correções futuras exigem nova versão e não se aplicam automaticamente às pautas existentes. Não ampliar cobertura de versão bloqueada. Uma pauta antiga que precise de ano descoberto não troca automaticamente de versão; migração ou ampliação de atendimento desse caso depende de decisão futura explícita, fora desta versão.

### Banco como autoridade e equivalência dos cálculos

Na aplicação, centralizar funções puras em `models/prazos.ts`, usadas por fila, painel e prévias e verificadas com Vitest. No banco, manter funções SQL equivalentes, reutilizadas pelas funções transacionais. O banco calcula os resultados persistidos usando dados da pauta, histórico, calendário fixado e instante da operação; resultados enviados pelo navegador não são autoridade.

Manter uma especificação documentada e a mesma coleção de casos de entrada e resultados esperados para TypeScript e SQL. Usar as mesmas versões de calendário e datas de referência. Incluir os casos aprovados de primeira resposta, devolução/reenvio no mesmo dia, saldo mínimo, atraso anterior, arquivamento após aprovação e antecedência; acrescentar verificação de virada de ano, fim de semana, limites de horário em São Paulo, versão imutável, seleção do calendário e falta de cobertura. Os testes de equivalência e permissões ainda serão implementados e executados; não estão aprovados por execução nesta etapa documental.

### Recebimentos externos e limites do escopo

Para telefone e WhatsApp, o envio original é o instante do cadastro no sistema, definido pelo banco. Registrar o canal e o editor que cadastrou em nome da secretaria. **A espera anterior ao cadastro não é medida** e não é possível informar envio retroativo nesta versão.

Reatribuição de jornalista fica fora desta versão. Também permanecem fora notificações, integrações WhatsApp/e-mail, anexos, busca/filtros extras, rascunho automático e preenchimento com IA, salvo solicitação futura conforme as etapas. Não corrigir link de pauta publicada nem reabrir estados finais.

### Preparação para a etapa 2

**Impedimentos de decisão:** não foi identificado conflito de regra ou escolha de negócio pendente que impeça começar a etapa 2 após a revisão desta consolidação e solicitação de Arthur. Isso não significa que implementação, permissões ou cálculos já foram validados.

**Detalhes resolvíveis durante a implementação:** tipos e nomes finais dos campos/funções, índices, formato validado dos detalhes do histórico, mecanismo de concorrência, ordem determinística das versões, limites de tamanho dos campos, validação de telefone/link e organização dos testes SQL. Esses detalhes devem respeitar as decisões aprovadas e não ampliar escopo; qualquer ambiguidade que altere comportamento aprovado volta para discussão.

**Preparação operacional quando a etapa 2 for autorizada:** conferir acesso ao projeto Supabase, variáveis de ambiente e usuários necessários. Esses acessos ainda não foram verificados e serão solicitados apenas quando necessários. Não são decisões de produto pendentes.

**Situação:** planejamento da etapa 1 consolidado para revisão final. Nenhum código, SQL executável ou funcionalidade implementados nesta consolidação; nenhum commit realizado. A etapa 2 não foi iniciada.

## 21/12/2026 — Implementação autônoma autorizada: etapas 2 a 5

Arthur autorizou temporariamente continuar sem aguardar “feito”, criar a branch `feat/implementacao-secom`, fazer commits por bloco e enviar essa branch ao origin, sem merge, force push ou deploy. Essa autorização não inclui funcionalidades opcionais ou preenchimento com IA. O enunciado original permanece preservado.

### Decisões técnicas da implementação

- **SQL em cinco arquivos:** 001 estrutura/RLS/prazos, 002 operações, 003 secretarias/calendário, 004 vínculo opcional dos perfis demo e 005 seed opcional. São transacionais, não removem dados e não tentam sobrescrever um esquema existente. Primeiro uso em projeto novo ou previamente inspecionado; instruções no README.
- **Concorrência:** `revisao` inteira em `pautas`, comparada após bloqueio `FOR UPDATE`. Uma decisão ou resposta baseada em revisão antiga falha mesmo se o status retornou a `enviada`. O relógio usado pela API é lido no banco após obter o bloqueio da pauta.
- **Núcleo privado:** a lógica transacional fica em `privado.executar`, sem permissão de execução para usuários da API. Os wrappers públicos aceitam somente a ação e seus dados autorizados; não expõem parâmetro de autor, horário ou calendário. O núcleo aceita um instante administrativo para seed e testes determinísticos; isso não fica disponível aos perfis da aplicação.
- **Calendário:** seleção por `bloqueado_em` descendente e desempate pelo identificador, escolhendo a versão válida que conclui os cálculos do envio. A preparação administrativa confere os feriados esperados de cada ano, incluindo Sexta-feira Santa calculada pela Páscoa gregoriana. Triggers impedem alteração de versão/cobertura e inclusão, alteração ou exclusão de feriados após bloqueio. Alteração de feriado e congelamento compartilham bloqueio da linha do calendário.
- **Dados atuais e histórico:** `dias_decisao` e `decisao_encerrada_em` são materializados ao encerrar a decisão; períodos anteriores ficam no histórico. O evento guarda nome do autor e nome do jornalista escolhido para apresentar autoria sem expor o cadastro de outros perfis. O calendário usado e ambas as avaliações de antecedência permanecem registrados.
- **Consultas:** Models percorrem páginas de resultados do PostgREST, evitando cortar silenciosamente listas e histórico no limite padrão de resposta. A aplicação foi dimensionada para o volume do desafio; não há busca ou filtros opcionais adicionados.
- **Sessão:** `@supabase/ssr`, cookies e proxy de renovação no Next.js 16; Controllers revalidam o usuário com `getUser`, inclusive nas Server Actions. Consultas dos Server Components também passam pelo Controller. Model de dados e Model de sessão são exclusivos do servidor. Não há cache compartilhado dos dados privados.
- **Formulários:** validação com Zod no Controller e verificação independente no SQL. Telefone com DDD, campos limitados e sem marcadores; evento exige data civil válida/local; URL publicada usa http/https sem credenciais. Campos controlados preservam preenchimento quando a Server Action retorna erro, sem depender do reset de formulários do React. Envio/reenvio e decisões importantes exigem revisão e confirmação; estado pendente desabilita o envio. A confirmação apresentada no detalhe depende do histórico efetivamente carregado, não de parâmetro de sucesso na URL.
- **Sem nova camada:** `controllers/`, `models/`, `app/` e `components/` têm responsabilidades concretas. Sem repositórios, serviços de negócio ou interfaces vazias adicionais.
- **Demonstração:** cinco usuários criados manualmente no Auth com e-mail confirmado; SQL liga os perfis por e-mail. Botões demo executam login real e só são habilitados por configuração do servidor. A senha demo não vai ao navegador nem ao Git. Só usar em projeto com dados fictícios.
- **Seed:** 60 pautas nas 12 secretarias, com todos os status, períodos de devolução, reenvios, produção aberta, publicações, arquivamentos e atrasos, além de envios atuais. Usa datas relativas ao relógio da execução e falha explicitamente se não houver cobertura; não pode ser repetido sem revisão manual e não apaga dados para reexecutar.
- **Interface:** CSS/Tailwind com paleta de azul e verde, estados nomeados, foco visível, botões com área de toque e formulários em uma coluna no celular. Datas no fuso municipal; alerta de antecedência separado de atraso da Secom. Painel com referências e denominadores aprovados, sem somar pendências globais às mensais.
- **Ferramentas:** Vitest, PGlite para PostgreSQL local, Testing Library/JSDOM para formulários e Playwright com Chrome instalado para desktop/celular. Prettier usado no código para legibilidade, sem reformatar o enunciado. O Next.js acrescentou automaticamente ao fim do AGENTS.md seus blocos de orientação da versão instalada; o texto original do desafio não mudou.

### Validação, limites e bloqueio externo

Os testes locais executam os mesmos arquivos SQL da entrega, com uma representação isolada do serviço Auth apenas para fornecer identidades. Não usam dados de um projeto Supabase existente. Casos comuns verificam TypeScript e SQL; testes adicionais exercitam RLS com papel `authenticated`, privilégios, primeira resposta, transições, revisão desatualizada, calendário e seed. O detalhe da execução mais recente fica em `PROGRESSO.md`.

A revisão no navegador cobre páginas públicas e redirecionamentos sem configuração, além de lista/histórico em renderização isolada com fixtures claramente identificadas como teste. Esses testes não representam validação de login bem-sucedido, cookies de sessão reais, telas autenticadas integradas ou aparelho físico.

**Bloqueio:** não há `.env.local`, URL/chave do projeto nem senha demo configuradas na pasta. Não foi aplicado SQL em banco remoto. O comando `npm run test:supabase` recusa execução sem essas variáveis e fornece o motivo; não pode ser reportado como aprovado. Resta configurar o serviço e executar o roteiro do README. Teste de concorrência entre conexões simultâneas no PostgreSQL/Supabase real também está pendente; localmente a revisão desatualizada é verificada.

### Como a IA foi usada

O Codex inspecionou os arquivos, implementou código e SQL, preparou dados fictícios, escreveu e executou testes locais, corrigiu falhas encontradas e produziu documentação. As regras de negócio vieram das decisões aprovadas por Arthur. O código e os resultados ficam versionados para revisão e defesa na entrevista; não foi alegada validação de integrações ou permissões remotas sem acesso ao serviço.


## 22/12/2026 — Revisão visual e pesquisa solicitadas por Arthur

Arthur pediu uma melhoria significativa do frontend, especialmente da entrada,
e pesquisa nas pautas. Isso autoriza incluir a pesquisa que havia ficado fora
do escopo inicial; os registros anteriores descrevem o planejamento daquela data.

A entrada passa a abrir diretamente no login, sem uma página intermediária e sem
as frases promocionais anteriores. A interface usa navegação lateral no desktop,
navegação adaptada ao celular e listas
compactas, formulários e histórico com a mesma hierarquia visual. A tabela de
pautas reorganiza as linhas no celular sem cortar as informações essenciais.

A pesquisa usa GET (q/status), é executada no servidor e combina palavras no
título, descrição e secretaria, ignorando acentos e caixa. O Model puro apenas
filtra o conjunto já retornado com sessão/RLS; o Controller não usa credenciais
privilegiadas. Mantém ordenação, mostra resultados vazios e aceita limpar os
filtros. Não há SQL dinâmico, migração ou alteração das permissões.

A escala atual é de cerca de 60 pautas por mês. Filtrar o conjunto autorizado em
memória é simples e evita duplicar a lógica de autorização. Com crescimento
significativo, a busca deve ser paginada no banco, mantendo RLS e critérios
equivalentes. Essa evolução não foi adicionada agora.


### Refinamento com referências do 21st.dev

Após a primeira prévia, Arthur pediu uma direção menos genérica usando sugestões
do 21st.dev. Foram consultados os exemplos **Sign In**, de Moderato
(`https://21st.dev/@jahed/components/sign-in`), e **Dashboard with Collapsible
Sidebar**, de Sonu kumar (`https://21st.dev/@uniquesonu/components/dashboard-with-collapsible-sidebar`).
O primeiro orientou a separação entre formulário e painel visual; o segundo,
o contraste da navegação, indicação ativa e hierarquia do conteúdo operacional.
São referências de composição: não foi copiado código nem instalada dependência
desses exemplos. Não foi implementada retração da barra lateral.

A entrada usa formulário à esquerda e ilustração vetorial autoral de uma cidade
à direita, com a lagoa como identidade do projeto fictício. Os passos numerados,
a tipografia serifada e os cartões repetidos de demonstração foram retirados.
Os perfis demo continuam acionando a autenticação existente, em botões compactos.
No celular, o painel ilustrativo é ocultado para priorizar o acesso. A paleta
combina azul, grafite e um acento cítrico na navegação; estados e prazos continuam
identificados por texto. A ilustração é conceitual, sem geografia ou dados reais.

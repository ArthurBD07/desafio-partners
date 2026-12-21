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
- Ainda pendentes: datas de referência de cada indicador mensal e definição precisa de “atrasadas” e “tempo médio”.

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

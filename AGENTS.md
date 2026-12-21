# AGENTS.md: instruções do projeto (leia tudo antes de agir)

## 1. Quem sou e como trabalhar comigo
- Sou Arthur e estou desenvolvendo este desafio técnico para um processo seletivo. Entrega: **23/12/2026**.
- Conheço React, TypeScript e Next.js. Vou usar o Codex no VS Code, GitHub para versionamento, Vercel para deploy e Supabase para autenticação e banco de dados.
- Quero uma entrega que demonstre entendimento do problema, qualidade técnica, atenção à experiência do usuário e decisões bem justificadas.
- Responda em português simples, com precisão técnica. Preciso entender, revisar e defender cada decisão na entrevista.
- Estou aprendendo a usar o Codex no VS Code. Me guie em um passo de cada vez e espere eu responder "feito" antes do próximo. Não execute etapas futuras sem minha solicitação.
- Siga as etapas da seção 9. Ao concluir cada etapa, explique o que foi feito, por quê, o que preciso fazer manualmente e como testar.
- Quando houver ambiguidade que afete prazo, acesso aos dados ou comportamento do sistema, apresente a dúvida e recomende uma solução. Registre as decisões em `DECISOES.md`.
- Sugira melhorias que resolvam problemas do enunciado. Explique o benefício e o esforço antes de ampliar o escopo.
- Priorize um fluxo completo, confiável e fácil de usar. Recursos extras só depois do essencial funcionar.
- Escreva código legível e comentários em português que expliquem regras de negócio, motivos das decisões e cuidados de segurança. Evite comentários que apenas repitam o código e mantenha-os atualizados.
- Valide as regras críticas com testes e verifique as permissões de acesso também no banco de dados.
- Mantenha `PROGRESSO.md` com o que foi feito, o que está pendente e o próximo passo.
- Não declare uma funcionalidade concluída ou um teste aprovado sem verificar. Informe claramente o que ainda não foi validado.

## 2. O desafio (texto original)
> **Desafio técnico.** Queremos ver como você entende um problema real e o que constrói para resolvê-lo. O case é fictício, mas o problema é do tipo que resolvemos no dia a dia. Não há tecnologia, formato ou escopo obrigatório. Use as ferramentas que preferir, inclusive inteligência artificial. As decisões são suas e contam tanto quanto o código. O que você construir serve só para esta avaliação e não será usado em nenhum projeto nosso.
>
> **O cliente.** Lagoa Serena é uma cidade fictícia de cerca de 280 mil habitantes. A prefeitura tem 12 secretarias: Saúde, Educação, Obras, Meio Ambiente, Assistência Social, Cultura e outras. Tudo o que a prefeitura divulga passa pela Secretaria de Comunicação, a Secom. Lá trabalham 2 editores e 8 jornalistas, que escrevem as matérias do site da prefeitura e os releases enviados à imprensa.
>
> **Como funciona hoje.** As secretarias sugerem pautas à Secom, cada uma do seu jeito: WhatsApp de um editor, e-mail, ligação ou ofício. São cerca de 60 sugestões por mês. Pode ser a inauguração de uma unidade de saúde, uma campanha de vacinação, a mudança no horário da coleta de lixo ou um festival no parque. Os editores leem, decidem o que vira matéria e passam a pauta para um jornalista. Quando falta informação, devolvem à secretaria com uma pergunta. Quando a pauta não serve, arquivam. O controle de tudo é uma planilha que só os editores atualizam. Para a prefeitura, dia útil é de segunda a sexta, menos os feriados nacionais e o aniversário da cidade, em 14 de setembro.
>
> **O que ouvimos.**
> - Editor: "As sugestões chegam por três grupos de WhatsApp, por e-mail e por telefone. Já perdi pauta boa porque a mensagem subiu na conversa."
> - Editora: "Metade chega sem o básico: data, local, quem fala pela secretaria, um telefone. Às vezes vem o nosso modelo preenchido pela metade, ainda com '[telefone]' no lugar do número. Aí começa o vai e volta."
> - Secretário de Comunicação: "Pauta de evento tem que chegar com pelo menos 5 dias úteis de antecedência, e a Secom responde toda sugestão em até 2 dias úteis. Isso está combinado, mas hoje não sei quem cumpre, nem se nós cumprimos. Quando a pauta volta para a secretaria com uma pergunta, o tempo parado lá não pode contar contra a Secom."
> - Assessora da Saúde: "Mando a pauta pelo celular, entre uma reunião e outra, e depois não sei se vai sair, se foi recusada, nem por quê. Fico ligando para saber. E, quando a matéria sai, quero o link para compartilhar."
> - Secretário de Obras: "Cada secretaria tem que ver só as próprias pautas. Já aconteceu de uma ação nossa circular entre as outras secretarias antes do anúncio."
> - Jornalista: "Fico sabendo que uma pauta é minha quando o editor me chama. O que preciso para escrever, o contato, os dados e quem fala, está espalhado em mensagens."
> - Secretário de Comunicação: "Todo fim de mês o prefeito me pergunta quais secretarias mais divulgaram e se a Secom está dando conta. Eu monto isso na mão."
>
> **O que precisamos.** Um sistema que organize esse fluxo, da sugestão da secretaria até a matéria publicada. Como ele funciona, o que entra na primeira versão e o que fica para depois são decisões suas. Se enxergar algo que não foi pedido e que resolve melhor o problema, proponha.
>
> **Prazo e entrega.** Até 23/12/2026. Entregue o que construiu da forma que achar melhor, junto com o que quiser que a gente saiba sobre as suas escolhas.

## 3. Stack
Next.js (App Router) + TypeScript + Tailwind, Supabase (Auth, Postgres, RLS), Vercel, Vitest.
### Arquitetura: MVC adaptado ao Next.js
- Adotar MVC adaptado ao Next.js, sem camadas extras.
- **View — `app/` e `components/`:** responsáveis pela apresentação; não fazem consultas diretas ao Supabase.
- **Controller — `controllers/`:** Server Actions que verificam a sessão, validam os dados e chamam os Models.
- **Model — `models/`:** regras de negócio e acesso ao Supabase. Módulos de acesso ao banco executam apenas no servidor.
- **Prazos — `models/prazos.ts`:** funções independentes do banco, testáveis com Vitest, compartilhadas pela fila e pelo painel.
- RLS e funções transacionais no banco continuam obrigatórios. Os Models chamam essas funções para mudanças de status; as verificações dos Controllers não substituem a segurança no banco.

## 4. Perfis e telas
- **Secretaria** (celular primeiro): nova pauta, minhas pautas com status e motivo, corrigir campos e responder à devolução, copiar/compartilhar o link.
- **Editor:** fila ordenada por prazo; aprovar e atribuir, devolver com pergunta, arquivar com motivo; registrar pauta recebida por telefone ou WhatsApp em nome de uma secretaria (guardar o canal).
- **Jornalista:** "Minhas pautas", com briefing completo numa tela; marcar como publicada com o link.
- **Gestor** (Secretário de Comunicação): painel mensal.

## 5. Fluxo
`enviada` → `devolvida` (volta para `enviada` quando respondida) | `em_producao` → `publicada`. Arquivar leva a `arquivada`, sempre com motivo. Aprovar já exige escolher o jornalista.

## 6. Regras de negócio
- Dia útil: segunda a sexta, menos feriados nacionais e 14/09. Fuso `America/Sao_Paulo`.
- Feriados: 01/01, Sexta-feira Santa (03/04/2026, 26/03/2027), 21/04, 01/05, 07/09, 14/09, 12/10, 02/11, 15/11, 20/11, 25/12. Carnaval e Corpus Christi são ponto facultativo e contam como úteis (registrar a suposição).
- **Primeira resposta** (aprovar, devolver ou arquivar): até o fim do 2º dia útil após o dia do envio.
- **Tempo com a Secom:** dias úteis acumulados até aprovar ou arquivar, sem contar o período `devolvida`. Ao voltar respondida, o prazo na fila é o saldo dos 2 dias, com mínimo de 1.
- **Evento:** precisa de 5 dias úteis entre o envio e a data (sem contar os dois dias). Com menos, não bloquear: exigir justificativa e marcar "fora do prazo".
- **Obrigatórios:** título, descrição, porta-voz, telefone válido; em eventos, também data e local. Recusar marcadores como `[telefone]` em qualquer campo.
- **Correção na devolução:** somente em `devolvida`, a secretaria pode corrigir título, descrição, porta-voz, telefone e, em eventos, data, local e justificativa de envio fora do prazo. Tipo da pauta, secretaria de origem, autor, canal, datas de controle e jornalista responsável permanecem fixos para a secretaria. Nos demais status, ela apenas consulta.
- **Reenvio:** exige resposta à pergunta e todas as validações novamente. Correções, resposta, autor, data, valores anteriores e novos de cada campo alterado e retorno para `enviada` são salvos na mesma transação. O briefing atual apresenta os dados corrigidos; o histórico preserva os originais.
- **Indicadores preservados:** o envio original e a primeira resposta (primeira aprovação, devolução ou decisão de arquivamento), incluindo sua avaliação de prazo, nunca são substituídos pelo reenvio. O tempo em `devolvida` não conta contra a Secom.
- **Mudança da data do evento:** recalcular a antecedência entre a data do reenvio e a nova data do evento, excluindo ambos os dias. Com menos de 5 dias úteis, exigir justificativa e gerar alerta operacional de fora do prazo, sem bloquear. Se a data não mudar, correções em outros campos não recalculam a antecedência. Preservar no histórico a avaliação original e cada reavaliação, com as datas usadas e o resultado; o indicador do envio original permanece inalterado.
- Casos de teste da primeira resposta: enviada em 21/12/2026 vence 23/12; em 24/12/2026 vence 29/12; em 11/09/2026 vence 16/09.
- Cálculo num único módulo (`models/prazos.ts`), com testes, usado pela fila e pelo painel.

## 7. Banco e segurança
- Tabelas: `secretarias` (12), `perfis`, `pautas`, `eventos_pauta` (autor, tipo, texto, data; base dos prazos e do histórico), `feriados`.
- RLS em todas. Secretaria lê só o que é dela (pautas e eventos). Jornalista lê as atribuídas a ele. Editor e gestor leem todas.
- Mudanças de status apenas por funções no banco, que conferem papel e status atual e gravam o evento na mesma transação.
- Views com `security_invoker`. Nunca usar `service_role` no front nem versionar `.env`.
- SQL versionado em `supabase/`, para eu colar no SQL Editor. Os usuários demo eu crio no painel do Supabase; o seed os liga aos perfis pelo e-mail.

## 8. Código e entrega
- Comentários em português explicando o **porquê** e as regras de negócio, para facilitar a manutenção. Não comentar o óbvio. Atualizar o comentário quando o código mudar.
- Painel: por mês e por secretaria, pautas enviadas e publicadas, % de primeira resposta no prazo (Secom), % de "Eventos com antecedência no envio original" (secretarias; mudanças posteriores geram alerta operacional separado, com ambas as avaliações preservadas no histórico), atrasadas e tempo médio.
- Seed com cerca de 60 pautas fictícias, datas relativas a hoje, incluindo atrasadas, devolvidas e arquivadas.
- Botões de acesso demo: Editor, Jornalista, Gestor, Saúde e Obras (só dados fictícios; registrar isso).
- `README.md` (como testar) e `DECISOES.md` (problema, escolhas, suposições, como usei IA, o que ficou para depois: notificações, WhatsApp/e-mail, anexos).

## 9. Etapas
1. Plano: telas, banco e suposições. **Sem código.**
2. Projeto, SQL com RLS, login, envio de pauta com validação.
3. Telas do editor e jornalista, histórico, prazos com testes, link.
4. Painel, seed, acessos demo, documentação.
5. Revisão: tentar acessar dados de outra secretaria pela API, testar no celular, rodar testes e build.
6. Só se sobrar tempo e eu pedir: preencher o formulário com IA a partir de uma mensagem colada.

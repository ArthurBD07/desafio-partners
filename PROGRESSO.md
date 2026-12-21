# Progresso do projeto

## 21/12/2026 — Etapa 1 consolidada, aguardando revisão final

### Definido e documentado

- MVC adaptado ao Next.js, sem camadas extras: Views, Controllers e Models; banco como autoridade dos prazos, com implementações equivalentes em TypeScript e SQL e os mesmos casos de teste.
- Telas e ações dos quatro perfis, Secretaria com prioridade ao celular, prazos claros para Editor e estados de carregamento, vazio, erro e confirmação.
- Devolução com correção dos campos autorizados, resposta obrigatória, revalidação, histórico antes/depois e reenvio transacional; envio original e primeira resposta preservados.
- Arquivamento exclusivo do Editor nos três status aprovados, preservando motivo, histórico, atribuição, aprovação e tempo de decisão. Estados finais encerrados; correção de link publicado indisponível.
- Contagem por datas úteis em São Paulo, períodos devolvidos excluídos, saldo com mínimo de um dia por reenvio e atrasos anteriores preservados. Limitação das datas inteiras e exemplos registrados.
- Indicadores mensais com referências, denominadores e pendentes definidos; resultados atualizados na consulta. Resumo “Pendências atuais — todos os meses” separado do filtro e das somas mensais.
- Modelagem de seis tabelas, relacionamentos, controles atuais e históricos, permissões por perfil e operações transacionais consolidados em `DECISOES.md`.
- Calendários versionados com cobertura inicial 2026–2027, preparados e congelados antes da disponibilização. Banco escolhe versão válida mais recente no envio e a fixa por pauta; cobertura desconhecida gera erro explícito. Correções não migram pautas antigas automaticamente.
- Recebimentos por telefone/WhatsApp medidos a partir do cadastro, sem medir espera anterior. Reatribuição fora desta versão.

### Impedimentos e detalhes de implementação

- Nenhuma decisão de negócio identificada como impedimento para iniciar a etapa 2 após revisão final e solicitação de Arthur.
- Tipos SQL, índices, nomes finais, detalhes estruturados do histórico, mecanismos de concorrência, validação de campos e testes serão definidos na implementação dentro das regras aprovadas.
- Acessos ao Supabase, ambiente e usuários ainda não foram verificados; preparação operacional ocorrerá quando necessária na etapa autorizada.

### Próximo passo

Aguardar revisão de Arthur da consolidação documental. Não iniciar a etapa 2 sem solicitação. A revisão da etapa 1 não implica autorização automática para implementar.

### Verificação

Somente documentação alterada. Enunciado original do AGENTS.md preservado por comparação exata. Regras e exemplos são critérios para validação futura: nenhuma funcionalidade, teste de equivalência ou permissão do banco foi implementado ou executado nesta consolidação. Nenhuma dependência instalada, SQL executado ou commit realizado.

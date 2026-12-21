# Progresso do projeto

## 21/12/2026 — Etapa 1 em andamento (sem código)

### Definido e aprovado

- Arquitetura MVC adaptada ao Next.js, sem camadas extras, com cálculos em `models/prazos.ts`.
- Telas e ações essenciais de Secretaria, Editor, Jornalista e Gestor; prioridade ao celular para Secretaria e à clareza dos prazos para Editor.
- Estados de carregamento, listas vazias, erros, confirmações e tratamento de decisão simultânea por outro editor.
- Correções durante a devolução, reenvio com resposta obrigatória, revalidação e histórico na mesma transação.
- Preservação do envio original, primeira resposta e avaliações de antecedência; indicador “Eventos com antecedência no envio original” separado dos alertas operacionais posteriores.

### Pendente na etapa 1

- Detalhar a modelagem do banco: campos, relacionamentos, restrições, permissões e funções transacionais, incluindo armazenamento do histórico e das avaliações preservadas.
- Revisar e definir as demais suposições do planejamento.
- Definir datas de referência dos indicadores mensais e o significado preciso de “atrasadas” e “tempo médio”.

### Próximo passo

Aguardar a revisão de Arthur. Após solicitação, continuar a modelagem do banco e as suposições na etapa 1, ainda sem implementar código. A etapa 2 não foi iniciada.

### Verificação

Alterações apenas documentais. Enunciado original preservado por comparação exata. Nenhuma funcionalidade implementada, dependência instalada ou teste funcional executado nesta atualização.

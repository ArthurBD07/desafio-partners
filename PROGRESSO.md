# Progresso do projeto

## 22/12/2026 — Concorrência validada no Supabase real pelo Codex

### Procedimento executado

- Usada a configuração existente de `.env.local`, carregada diretamente pelo Node, sem exibir ou copiar credenciais. Execução temporária pelo terminal com o SDK Supabase instalado, sem criar ou alterar arquivos de código.
- Criados dois clientes independentes, sem persistência de sessão, e realizados dois logins do usuário demo Editor. Confirmado que os identificadores de sessão Auth eram distintos, sem registrá-los na documentação.
- Criada na Saúde a pauta fictícia **“TESTE — Concorrência”**, ID `8f411c53-7c1d-4a8a-87d7-7ddb32401d8e`, por `enviar_pauta`. Ambas as sessões leram o status `enviada` e a revisão `1`.
- Disparadas em paralelo, via `Promise.all`, duas chamadas independentes de `decidir_pauta`, ambas de devolução, para a mesma pauta e revisão `1`, com textos identificando cada sessão. Inícios registrados em 22/12/2026 às 20:36:28.582 e 20:36:28.583, em `America/Sao_Paulo`.

### Resultado real verificado

- Sessão 1: decisão aceita. Sessão 2: rejeitada com código `P0001` e mensagem **“A pauta já foi atualizada. Recarregue e revise antes de confirmar.”**
- Após a disputa: status `devolvida`, revisão `2` e exatamente dois eventos — um `envio` e uma `devolucao` (`enviada` → `devolvida`), com autoria do Editor conferida. A tentativa rejeitada não duplicou a transição nem incrementou novamente a revisão.
- Encerramento pela função pública de decisão, usando a revisão atual: pauta arquivada com motivo explicando o teste, sem exclusão. Consulta final confirmou status `arquivada`, revisão `3` e exatamente três eventos: `envio`, `devolucao` e `arquivamento` (`devolvida` → `arquivada`). O motivo ficou preservado no histórico. As duas sessões do teste foram encerradas.
- A primeira tentativa do procedimento parou antes de criar qualquer pauta: a passagem de texto acentuado pelo terminal alterou o filtro “Saúde”, causando `PGRST116` na consulta. A execução foi corrigida usando escapes Unicode e repetida com sucesso. Não houve alteração de SQL remoto nem desativação de proteções.

Este teste confirma o comportamento observado de duas requisições simultâneas pela API real, com sessões independentes e a mesma revisão. Não houve instrumentação das conexões internas do pool nem indução artificial de espera por bloqueio no banco; não é um teste de carga ou de todas as combinações de decisões.

### Situação e próximo passo

A pendência anterior de concorrência foi validada neste cenário. Também foi verificado, no encerramento, arquivamento a partir de `devolvida`; arquivamento a partir de `em_producao` permanece não testado no ambiente real. A conferência manual dos totais do painel continua pendente, sem aprovação declarada. A pauta fictícia permanece no banco e pode participar dos indicadores; considerar esse registro na reconciliação.

Somente `PROGRESSO.md` foi alterado neste passo. Nenhum SQL remoto foi alterado, dado excluído, commit, push ou merge realizado. Aguardar solicitação de Arthur para o próximo passo.

## 22/12/2026 — Arquivamento na Vercel confirmado por Arthur

Arthur confirmou na Vercel o arquivamento pelo Editor de uma pauta em `enviada`, com motivo, autoria, transição e atraso anterior registrados no histórico. O Codex não reexecutou esse teste. Arquivamentos a partir de `devolvida` e `em_producao` não foram testados no ambiente real.

Permanecem pendentes a concorrência entre conexões e a conferência manual dos totais do painel, sem aprovação declarada. Este registro atualiza a pendência geral de arquivamento dos registros anteriores, preservados abaixo como histórico.

As atualizações documentais incluem a URL pública e os testes anteriores em localhost com Supabase real, na Vercel e em celular físico, detalhados na seção seguinte e no README. Arthur autorizou conferir o diff, fazer commit somente de `README.md` e `PROGRESSO.md` e enviá-lo para `feat/implementacao-secom`, sem alterar código, incluir credenciais ou fazer merge na `main`.

## 22/12/2026 — Produção e teste em celular físico confirmados por Arthur

Produção: [desafio-partners.vercel.app](https://desafio-partners.vercel.app).

Este registro atualiza as pendências dos registros anteriores, preservados abaixo como histórico. Os resultados foram executados e informados por Arthur; não foram reexecutados pelo Codex neste passo.

### Verificações confirmadas por ambiente

- **Localhost com Supabase real:** fluxo completo — Saúde envia; Editor devolve; Saúde corrige o telefone e responde; Editor aprova e atribui; Jornalista publica; Saúde copia o link. Histórico e valores anterior/novo do telefone conferidos; Gestor acessou o painel mensal com dados do ambiente demo. SQL 001–005 aplicados, cinco usuários demo criados e `npm run test:supabase` aprovado, conforme registro anterior.
- **Vercel:** login de Saúde, Obras e Gestor; leitura da pauta publicada; histórico; bloqueio de acesso de Obras à pauta da Saúde.
- **Celular físico:** login como Saúde e abertura e leitura de uma pauta.

O fluxo completo foi testado em localhost com Supabase real. As verificações na Vercel e no celular físico se limitam aos itens acima.

### Pendências e próximo passo

- Concorrência entre conexões.
- Arquivamento no ambiente real.
- Conferência manual dos totais do painel.

Esses três testes permanecem pendentes, sem aprovação declarada. Aguardar solicitação de Arthur para o próximo passo. Neste passo, somente `README.md` e `PROGRESSO.md` foram atualizados, sem alteração de código, execução de testes, commit ou push. Nenhuma credencial ou conteúdo de `.env.local` foi incluído.

## 22/12/2026 — Validação no Supabase real informada por Arthur

Este registro atualiza a situação dos bloqueios e próximos passos anteriores, mantidos abaixo como histórico. Os resultados desta seção foram executados e confirmados por Arthur; não foram reexecutados pelo Codex neste passo.

### Testes e verificações confirmados

- SQL 001–005 aplicados no Supabase real e cinco usuários demo criados.
- `npm run test:supabase`: aprovado.
- Fluxo manual confirmado: Saúde envia a pauta; Editor devolve; Saúde corrige o telefone e responde; Editor aprova e atribui; Jornalista publica; Saúde copia o link.
- Histórico conferido, incluindo os valores anterior e novo do telefone corrigido.
- Gestor acessou o painel mensal com dados reais do ambiente demo. Os totais do painel ainda não foram reconciliados manualmente.

### Pendências e próximo passo

- Publicação na Vercel e conferência online.
- Reconciliação manual dos totais do painel.
- Teste em celular físico.
- Teste de concorrência entre conexões.

Aguardar solicitação de Arthur para o próximo passo. Neste passo, somente este documento foi atualizado: sem alteração de código, execução de testes, commit ou push. Nenhuma credencial ou conteúdo de `.env.local` foi copiado para a documentação.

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

## 21/12/2026 — Etapa 2 iniciada: base executável

Arthur autorizou o início da etapa 2, limitado neste bloco à base do projeto. O registro anterior da etapa 1 permanece como histórico do planejamento.

### Criado

- Next.js 16.5.3 com App Router, React/React DOM 19.3.1, TypeScript 5.9.3, Tailwind/PostCSS 4.3.5 e ESLint 9.39.5 com configuração do Next.js.
- npm e `package-lock.json` para instalação reproduzível; `.nvmrc` com Node.js 22.16.0 e requisito de Node 22 no `package.json`.
- Scripts `dev`, `lint`, `build` e `start`; TypeScript estrito, alias `@/*` e raiz explícita do Turbopack para não considerar projetos vizinhos no Desktop.
- Página inicial em português em `app/page.tsx`, layout com idioma `pt-BR`, metadados e CSS global com Tailwind. Sem fontes remotas necessárias ao build.
- `.gitignore` para dependências, builds, logs e arquivos `.env*`, exceto `.env.example` sem credenciais. Nenhuma variável é necessária neste bloco.
- `README.md` com instalação, execução e verificações. Configuração montada diretamente para preservar documentação e repositório existentes, sem executar gerador ou reinicializar o Git.
- Apenas a View tem responsabilidade concreta neste bloco. Não criar pastas ou arquivos vazios de Controllers, Models ou componentes.

### Verificações executadas e resultados

- Ambiente confirmado: Node.js 22.16.0 e npm 10.9.2.
- `npm install` e posterior `npm ci`: concluídos. A auditoria automática da instalação reportou 0 vulnerabilidades naquele momento; isso não é uma auditoria funcional ou de segurança da aplicação.
- `npm run lint`: aprovado, sem erros nem avisos, com `--max-warnings=0`. O primeiro lint apontou exportação anônima no PostCSS; corrigida antes da verificação final.
- `npm run build`: aprovado, incluindo TypeScript e geração estática da página inicial. O aviso inicial sobre lockfile fora do repositório foi resolvido com a raiz do Turbopack explícita.
- Servidor de produção iniciado temporariamente em `127.0.0.1:3100`: página inicial respondeu HTTP 200, com título esperado e idioma `pt-BR`; CSS compilado do Tailwind respondeu HTTP 200 e contém a classe usada na página. Servidor encerrado após a verificação.
- Conferência dos requisitos `engines` das dependências instaladas aplicáveis ao sistema: nenhuma incompatibilidade declarada com Node.js 22.16.0.
- `git check-ignore`: confirmou dependências, builds e arquivos de ambiente ignorados; `.env.example` permanece disponível para versionamento. `git diff` confirmou AGENTS.md e DECISOES.md sem alterações neste bloco; `.git` preservado.

### Limitação da ferramenta de lint

O npm avisa que ESLint 9.39.5 está fora de suporte. A tentativa de usar ESLint 10.17.0 trouxe dependências que exigem Node.js 22.18 e conflitos de dependências pares com plugins usados pela configuração do Next.js. A versão 9.39.5 foi mantida por compatibilidade com Node.js 22.16.0 e com os plugins, sem ignorar requisitos de instalação. Revisar a atualização em bloco futuro se o requisito de Node ou as dependências mudarem. O aviso é da instalação; a execução final de lint passou sem avisos.

### Ainda não implementado ou validado

- Supabase, SQL, RLS, autenticação e regras de negócio não foram implementados neste bloco; testes de regras, equivalência TypeScript/SQL e permissões continuam pendentes.
- Não houve inspeção visual em navegador nem teste de uso no celular; a verificação da página foi por HTTP e HTML/CSS.
- Nenhum commit, push ou deploy realizado. A etapa 2 como um todo não está concluída.

### Como abrir e próximo passo

Na pasta do projeto, executar `npm run dev` e abrir http://localhost:3000; encerrar com Ctrl+C. Para outra instalação, executar `npm ci` antes. Aguardar Arthur testar a página e responder antes de iniciar outro bloco da etapa 2.

## 21/12/2026 — Implementação autônoma: fluxo preparado e validação local

Arthur autorizou avançar sem aguardar “feito”, fazer commits coerentes e push somente da branch `feat/implementacao-secom`. A orientação de espera dos registros anteriores ficou temporariamente substituída por essa autorização.

### Implementado

- Etapa 2: integração preparada com Supabase SSR, sessão, login/logout, proteção por perfil, envio validado e SQL com seis tabelas/RLS. Nenhum banco remoto foi alterado.
- Etapa 3: fila por vencimento, registro pelo Editor em nome da secretaria/canal, decisões com revisão/confirmação, devolução/correções/reenvio, briefing/histórico, atribuição e publicação com link. Banco confere papel, vínculo, status e revisão; campos ficam preenchidos quando a ação retorna erro.
- Etapa 4: painel mensal com referências/denominadores aprovados e resumo de pendências de todos os meses; calendário preparado/congelado 2026–2027, 12 secretarias, vínculo de usuários demo por e-mail e seed de 60 pautas com histórico e todos os status. README detalha preparação e demonstração; DECISOES.md registra escolhas e uso de IA.
- Etapa 5: verificações locais de regras, SQL, RLS, formulários e partes da interface. A validação integrada no Supabase real permanece pendente; não declarar as etapas funcionais concluídas nesse ambiente.
- Refinamento visual após inspeção de screenshots, incluindo foco visível, layout móvel e separação entre título/data no histórico.

### Resultados efetivamente verificados

| Verificação | Resultado |
|---|---|
| `npm test` | 82 testes aprovados em 6 arquivos: TypeScript/SQL, transições, preservação de dados, pausas/saldo, atrasos, calendário, seed, RLS, gravações diretas, revisão desatualizada, indicadores e formulários. |
| `npm run lint` | Aprovado, sem erros/avisos (`--max-warnings=0`). |
| `npm run build` | Aprovado, com TypeScript e rotas públicas/dinâmicas. |
| `npm run typecheck` | Aprovado. |
| `npm run test:e2e` | 6 casos aprovados no Chrome, entre desktop e viewport de celular: páginas públicas, teclado, configuração ausente, proteção das rotas e componentes de lista/histórico com fixtures de teste identificadas. |
| Seed em PostgreSQL local | 60 pautas, 12 secretarias, cinco status e reenvios; segunda execução recusada sem apagar dados. |
| Requisitos das dependências | Nenhuma dependência instalada aplicável ao Windows declarou engines incompatíveis com Node.js 22.16.0. |
| `npm run test:supabase` | Bloqueado por ausência de `.env.local`, URL/chave pública e senha demo. Nenhum teste remoto foi executado ou aprovado. |
| Enunciado original | Conferido contra `main`: conteúdo idêntico. Next.js acrescentou apenas seus blocos automáticos no fim do AGENTS.md. |
| Segredos | Apenas `.env.example` sem credenciais está versionado. Busca nos arquivos revisados não encontrou secret key ou chave privada; referências a `service_role` são proibições documentais. |

Os testes de SQL usam PGlite, um PostgreSQL embarcado e isolado; apenas a fonte de identidades Auth é preparada pelo teste. Não equivalem à validação do serviço Supabase Auth/PostgREST. O teste de concorrência local confirma rejeição de revisão antiga; disputa real entre conexões simultâneas está pendente. Screenshots de entrada e componentes foram inspecionados; nenhuma tela autenticada integrada foi simulada para alegar conclusão.

### Bloqueios e limitações

- Não existe `.env.local` e não há configuração do Supabase nesta pasta. Não foi usado acesso a outros projetos, nem solicitado um projeto arbitrário por conta própria.
- Ainda precisam de verificação real: autenticação/cookies, todo o roteiro entre perfis, chamadas pela API do Supabase, concorrência entre conexões e uso em aparelho físico.
- Permanecem as limitações aprovadas: calendário fixado, cobertura 2026–2027, datas inteiras, espera externa anterior ao cadastro não medida, sem reatribuição/reabertura/correção de link publicado. Sem recursos opcionais, IA no formulário, deploy ou merge na main.
- O aviso de suporte do ESLint 9 na instalação permanece documentado; lint e build não foram enfraquecidos para passar.

### Git

Branch de trabalho: `feat/implementacao-secom`, criada preservando alterações locais. Commits de implementação: `a3948a0` (base), `14ec27c` (banco/regras/testes) e `17da359` (sessão/telas/painel/testes). Documentação será incluída em commit próprio; resultado do push registrado no fechamento abaixo. Nenhum merge ou force push.

### Próximo passo manual

Seguir as seções 2 e 5 do README: criar/selecionar projeto exclusivo, copiar `.env.example` para `.env.local`, preencher URL/chave pública, aplicar SQL 001–003, criar os cinco usuários Auth confirmados, executar 004 e opcionalmente 005, configurar a senha demo e reiniciar. Executar `npm run test:supabase` e o roteiro completo Saúde → Editor → Saúde → Editor → Jornalista → Gestor, incluindo isolamento por Obras. Para abrir agora: `npm run dev` e http://localhost:3000.

### Fechamento do Git e envio remoto

- Commits locais: `a3948a0` (base), `14ec27c` (SQL/regras/testes), `17da359` (sessão/telas/painel) e `3b4d61b` (documentação). Este fechamento fica em commit documental adicional.
- O push por Git foi tentado, mas ficou aguardando o Git Credential Manager. A tentativa sem interação confirmou: “Cannot prompt because user interactivity has been disabled” e “unable to get password from user”. Nenhum push foi confirmado.
- O conector GitHub consegue consultar este repositório, mas suas operações disponíveis não transportam os commits Git locais. Não recriei o histórico por outro caminho nem alterei a main.
- Ao retornar, autentique o GitHub quando o Git Credential Manager solicitar e execute `git push -u origin feat/implementacao-secom`. Todos os commits permanecem nesta branch local; não é necessário refazer a implementação.
- Verificações finais: 82 testes Vitest e 6 casos de navegador aprovados; lint, TypeScript e build aprovados. Após a pequena correção visual da data do histórico no celular, build e os 6 casos de navegador foram repetidos com sucesso.

## 21/12/2026 — Revisão independente no Cloud após o push

Arthur enviou a branch `feat/implementacao-secom` ao GitHub. A revisão partiu
exatamente do commit `782fa2d`, em checkout separado, preservando o Windows e
sem merge na main.

### Conferência do relato da implementação

- Os 82 testes originais foram repetidos e passaram.
- Lint sem avisos e build de produção passaram na base publicada.
- Os 6 testes de navegador passaram no Chromium do Cloud, com adaptação local
  do comando Windows e do executável. Cobrem entrada sem configuração, rotas
  protegidas e lista/histórico isolados; não o fluxo autenticado no Supabase.
- Capturas da entrada desktop e dos componentes em viewport móvel foram
  inspecionadas. Não representam telas autenticadas integradas.
- Node.js 22.16.0 foi instalado em diretório de ferramentas do Cloud para usar
  a mesma versão especificada no projeto, em vez do Node 24 padrão da máquina.

### Acréscimos de validação nesta branch

- `tests/fixtures/prazos-independentes.json`: os 50 resultados esperados
  preparados na frente independente e conferidos por Python antes da revisão.
- `tests/prazos-independentes.test.ts`: executa os 50 casos em TypeScript e os
  mesmos 50 no SQL real em PGlite, mais uma verificação de correspondência do
  calendário. Inclui feriados, limite de cinco dias, reenvios, pausas, 2028 e
  meia-noite em São Paulo.
- `playwright.config.ts`: escolhe npm/npm.cmd conforme o sistema e aceita
  PLAYWRIGHT_EXECUTABLE_PATH para usar um navegador já instalado. O Chrome
  continua sendo o padrão; não altera o comportamento da aplicação.

### Resultados após os acréscimos

- Vitest: **183/183 testes aprovados**, em 7 arquivos.
- Navegador: **6/6 aprovados** com a configuração do próprio projeto e Chromium
  indicado por PLAYWRIGHT_EXECUTABLE_PATH.
- Lint e TypeScript: aprovados, sem enfraquecer verificações.
- Build da base publicada: aprovado. Os acréscimos alteram testes/configuração
  de testes/documentação, sem mudar código de aplicação ou SQL de produção.
- `git diff --check`: sem problemas de whitespace.

### Limites e próximo passo

Não há configuração Supabase nesta frente. Login/cookies reais, fluxo autenticado
entre os quatro perfis, concorrência entre conexões e uso em aparelho físico
continuam pendentes. Esses resultados não equivalem à aprovação integrada do
sistema. Continuar pela configuração descrita no README, seguida de
`npm run test:supabase` e do roteiro manual completo.

Branch da revisão: `test/revisao-implementacao`. Alterações propostas para
`feat/implementacao-secom`, sem merge automático e sem alteração na main.

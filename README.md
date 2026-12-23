# Central de pautas — Lagoa Serena

Sistema de avaliação para organizar sugestões das secretarias até a publicação. Prefeitura, contatos e pautas de demonstração são fictícios. Planejamento completo em `DECISOES.md`; enunciado original em `AGENTS.md`.

## Estado da entrega

Produção: [desafio-partners.vercel.app](https://desafio-partners.vercel.app).

Implementados: sessão com Supabase Auth, telas dos quatro perfis, envio/correção/devolução/aprovação/arquivamento/publicação, histórico, prazos, painel e seed. SQL 001–005 aplicados no Supabase real, cinco usuários demo criados e `npm run test:supabase` aprovado, conforme confirmação de Arthur.

Arthur confirmou o fluxo completo em localhost com Supabase real: Saúde envia; Editor devolve; Saúde corrige o telefone e responde; Editor aprova e atribui; Jornalista publica; Saúde copia o link. O histórico e os valores anterior/novo do telefone foram conferidos. O Gestor acessou o painel mensal com dados do ambiente demo.

Na Vercel, foram confirmados login de Saúde, Obras e Gestor, leitura da pauta publicada, histórico e bloqueio de acesso de Obras à pauta da Saúde. Em celular físico, foram confirmados login como Saúde e abertura e leitura de uma pauta. Esses resultados foram informados por Arthur; não significam que o fluxo completo foi repetido na Vercel ou no celular.

Arthur também confirmou na Vercel o arquivamento pelo Editor de uma pauta em `enviada`, com motivo, autoria, transição e atraso anterior registrados no histórico. Arquivamentos a partir de `devolvida` e `em_producao` não foram testados no ambiente real.

Permanecem pendentes: concorrência entre conexões e conferência manual dos totais do painel. Esses testes não estão declarados como aprovados.

## 1. Instalação e execução

Use Node.js **22.16.0** e npm. No terminal da pasta:

```sh
npm ci
npm run dev
```

Abra http://localhost:3000 e clique em “Acessar a central”. Sem configuração, a entrada informa o que falta. Encerre o servidor com Ctrl+C. Não é necessário instalar PostgreSQL para executar os testes locais.

## 2. Configurar o Supabase

1. Crie ou escolha **um projeto exclusivo para este desafio e dados fictícios**. Se já houver tabelas, confira seu conteúdo antes: os scripts não fazem limpeza nem migração automática de um sistema existente.
2. Copie `.env.example` para `.env.local` na raiz.
3. No painel do projeto, copie a Project URL e a **publishable key** (a chave pública; a anon key legada também é aceita pelo SDK). Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Nunca coloque `service_role` ou secret key nessas variáveis.
4. No SQL Editor, execute cada arquivo completo, **uma vez e nesta ordem**:

| Arquivo | Conteúdo |
|---|---|
| `supabase/001_estrutura.sql` | Seis tabelas, RLS, permissões, proteção do calendário e cálculos de prazo. |
| `supabase/002_operacoes.sql` | Funções transacionais e autorização das mudanças. |
| `supabase/003_cadastros.sql` | 12 secretarias e calendário preparado/congelado de 2026–2027. |

Cada arquivo usa transação. Se um script falhar, confira a mensagem e execute `ROLLBACK;` antes de tentar novamente na mesma sessão SQL. Não remova tabelas existentes para contornar conflito de nomes. Não execute `tests/banco.ts` no Supabase: ele prepara exclusivamente o banco isolado dos testes.

5. Em Authentication → Users, crie os usuários demo abaixo com e-mail confirmado (Auto Confirm User) e uma senha escolhida por você. Não é necessário enviar mensagens de confirmação. Não publique a senha no repositório.
6. Execute `004_perfis_demo.sql`, que vincula usuários por e-mail. Ele não cria contas Auth e não substitui perfis divergentes.
7. Execute opcionalmente `005_seed_demo.sql` para criar **60 pautas**, distribuídas entre as 12 secretarias, com todos os status, atrasos, reenvios e histórico. Não apaga dados nem permite duplicar a execução. As datas são relativas ao relógio do banco; se saírem da cobertura 2026–2027, a operação falha explicitamente. O seed usa o núcleo administrativo privado para datas históricas; usuários da API não podem executá-lo nem escolher datas de controle.
8. Para habilitar os botões demo, defina `DEMO_HABILITADO=true` e `DEMO_PASSWORD` com a senha comum escolhida para os cinco usuários. A senha só é lida no servidor. Isso permite que visitantes entrem nesses perfis: habilite somente no ambiente fictício de avaliação. Com `false`, use o formulário de e-mail e senha normalmente.
9. Reinicie `npm run dev` após editar `.env.local`. Para produção local, gere um novo build com as variáveis já preenchidas.

| Acesso | E-mail | Permissão |
|---|---|---|
| Editor | `editor@demo.lagoaserena.test` | Todas as pautas; atribuir, devolver, arquivar e registrar em nome de secretaria. |
| Jornalista | `jornalista@demo.lagoaserena.test` | Apenas atribuídas; publicar com link. |
| Gestor | `gestor@demo.lagoaserena.test` | Consulta geral, painel mensal e pendências atuais. |
| Saúde | `saude@demo.lagoaserena.test` | Apenas Saúde; enviar, corrigir e responder devolução. |
| Obras | `obras@demo.lagoaserena.test` | Apenas Obras, com as mesmas ações de secretaria. |

Nenhum perfil altera seu papel ou secretaria. Não há cadastro público de usuários, edição de perfis, exclusão de pautas ou reatribuição nesta versão.

## 3. Arquitetura e segurança

- **View:** `app/` e `components/`, sem consultas diretas ao Supabase.
- **Controller:** `controllers/`, consultas autenticadas para Server Components e Server Actions com sessão e validação.
- **Model:** `models/`, dados e regras. Módulos de acesso ao Supabase usam `server-only`; o proxy renova cookies e cada operação revalida o usuário com `getUser`.
- **Prazos:** funções puras em `models/prazos.ts` e equivalentes SQL. O banco decide os resultados persistidos, usando relógio, autor e calendário confiáveis. O navegador não escolhe calendário, datas de controle, status ou papéis.
- **Banco:** RLS nas seis tabelas; usuários têm leitura autorizada e execução apenas das operações públicas previstas. Gravações diretas são negadas. Funções com privilégio elevado têm caminho de busca fixo e autorização explícita.
- **Concorrência:** bloqueio de linha e revisão inteira da pauta. Um editor com versão desatualizada precisa recarregar, mesmo se o status voltou a ser `enviada`.

Sessão e dados privados não são compartilhados por cache. O calendário é fixado no envio original; versões bloqueadas e seus feriados são imutáveis, inclusive a cobertura. A seleção considera a versão preparada e bloqueada mais recente que conclui todos os cálculos necessários ao envio.

## 4. Testes e verificações

```sh
npm test
npm run lint
npm run build
npm run typecheck
npm run test:e2e
```

- **Vitest/PGlite:** executa os SQL reais em PostgreSQL embarcado isolado. Somente Auth é representado por uma tabela e `auth.uid()` de teste. Verifica prazos nas duas implementações, transições, dados originais, pausas, saldo mínimo, atrasos, RLS, gravações proibidas, revisões desatualizadas, calendário e seed. Também verifica indicadores e formulários com respostas de erro controladas.
- **Playwright:** usa Google Chrome instalado, em desktop e viewport de celular. Verifica entrada/configuração ausente, teclado, ausência de overflow e proteção das rotas. Testa lista/histórico com fixtures claramente identificadas, fora da aplicação. Não simula autenticação bem-sucedida. Se Chrome não estiver instalado, instale-o ou mude `channel` em `playwright.config.ts` para um navegador disponível; não confunda viewport com teste em aparelho físico.
Em Linux/macOS, o executor seleciona `npm`; no Windows, `npm.cmd`. O Chrome
continua sendo o navegador padrão. Para usar um Chromium já instalado, informe
`PLAYWRIGHT_EXECUTABLE_PATH` com o caminho do executável antes de executar
`npm run test:e2e` (por exemplo, `/usr/bin/chromium` no Linux).

Os critérios independentes em `tests/fixtures/prazos-independentes.json` são
executados pelo Vitest contra TypeScript e SQL em PGlite. A revisão Cloud
confirmou 183 testes locais e 6 testes de navegador; isso não substitui a
verificação no Supabase real.

- **Supabase real:** após configurar os usuários e seed, execute:

```sh
npm run test:supabase
```

Esse comando exige as variáveis de `.env.local`, faz login real de Saúde/Obras e verifica isolamento de pautas/histórico, anônimo e bloqueios de escrita/decisão pela API. Sem configuração, falha informando o bloqueio; isso não é um teste aprovado. Ele não altera dados de negócio quando as permissões estão corretas. Complete também o roteiro manual abaixo para validar sessão, cookies e todas as ações no serviço real.

`npm run build` inclui TypeScript; `npm run typecheck` pode ser executado separadamente após o build. O lint não aceita avisos. Não há testes desativados para passar build.

Para executar produção local:

```sh
npm run build
npm start
```

## 5. Roteiro de demonstração após conectar o Supabase

1. Entre como **Saúde**, envie uma pauta com contato completo; teste também marcador como `[telefone]`, data inválida e evento sem antecedência/justificativa. Revise os dados antes de confirmar.
2. Entre como **Obras** em janela separada e tente abrir a URL da pauta da Saúde: ela deve ficar indisponível.
3. Como **Editor**, abra a pauta, confira o prazo e devolva com uma pergunta.
4. Como **Saúde**, corrija telefone ou local, responda e reenvie. Confira o histórico antes/depois e a preservação do envio original. Se mudar a data, confira a reavaliação operacional sem alterar a avaliação original.
5. Como **Editor**, aprove escolhendo o Jornalista. Para testar revisão desatualizada, abra a pauta em duas abas antes de decidir; a segunda decisão deve ser recusada pelo banco.
6. Como **Jornalista**, veja o briefing atualizado e publique com URL `https://…`; revise cuidadosamente, pois o link não pode ser corrigido depois.
7. Como **Saúde**, copie o link publicado. Em outra pauta, teste arquivamento pelo Editor, motivo visível e manutenção do acesso do jornalista atribuído.
8. Como **Gestor**, consulte o mês, referências e denominadores; compare com “Pendências atuais — todos os meses”, que não segue o filtro e não deve ser somado às contagens mensais.
9. Saia e tente reabrir páginas protegidas. Repita no celular real e registre os resultados pendentes em `PROGRESSO.md`.

## 6. Limitações conhecidas

- Concorrência entre conexões e conferência manual dos totais do painel ainda não foram validados. Arquivamento no ambiente real foi confirmado apenas a partir de `enviada`; a partir de `devolvida` e `em_producao` permanece não testado. O teste local de revisão desatualizada não equivale à disputa entre conexões simultâneas. A validação em celular físico cobriu login como Saúde e abertura e leitura de uma pauta.
- Calendário inicial 2026–2027. Cálculo sem cobertura falha, sem presumir feriados. Versões futuras não corrigem automaticamente pautas existentes. Migração de calendário exigirá decisão explícita futura.
- Dias úteis inteiros, não horas efetivas: exclui dia do envio/reenvio e inclui dia útil posterior da devolução/decisão. Primeira resposta, prazo atual e acumulado são medidas distintas; mínimo de 1 dia no reenvio não apaga atraso.
- Telefone/WhatsApp medidos a partir do cadastro; espera anterior não é medida.
- Sem correção de link publicado, reabertura, reatribuição, notificações, anexos, integrações de mensagens, rascunho automático ou preenchimento com IA.
- O painel é atualizado na consulta; não reconstrói o encerramento do mês. Totais e percentuais seguem datas de referência próprias.
- ESLint 9.39.5 tem aviso de fim de suporte do npm; foi mantido por compatibilidade com o Node solicitado e os plugins. A tentativa de ESLint 10 trouxe dependências incompatíveis com Node 22.16.0. A execução do lint passa sem avisos.

## Uso de IA

O Codex ajudou no planejamento, implementação, testes e documentação seguindo decisões revisadas por Arthur. Os arquivos e testes estão disponíveis para revisão; os registros acima distinguem os ambientes validados e os testes ainda pendentes. Detalhes e justificativas em `DECISOES.md`.

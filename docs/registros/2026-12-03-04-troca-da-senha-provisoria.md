# Primeiro acesso sem digitar a senha provisória de novo

03/12/2026 · Agente (Claude Code)

> Ticket [20](../tickets/20-troca-da-senha-provisoria.md), issue [#34](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/34). Depende do ticket 29 da API ([GabrielPittaBr/fhdod-satisfacao-api#54](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/54)), `done` na `develop` de lá: o `PATCH /auth/senha` aceita a troca sem `senhaAtual` enquanto a conta está com a senha provisória, e a sessão aberta com ela dura 30 minutos.
>
> Quem entrava com a senha provisória caía em "Crie a sua senha" e tinha de digitar a provisória de novo, logo depois de digitá-la no login. Agora a tela do primeiro acesso pede só a nova senha e a confirmação. A troca pelo menu "Trocar senha" continua pedindo a senha atual.

## O que foi feito

- **Os schemas** (`features/auth/schemas.ts`): o `senhaSchema` (troca pelo menu) e o `senhaDoPrimeiroAcessoSchema` (primeiro acesso) usam as mesmas regras da nova senha e da confirmação. O do primeiro acesso não tem `senhaAtual`, e os dois saem já como o corpo do `PATCH /auth/senha` (`CorpoDaTroca`, tipado pelo contrato), sem a confirmação: o do primeiro acesso, só com `novaSenha`.
- **Os dois formulários** (`features/auth/components/FormulariosDaSenha.tsx`):
  - `FormularioDoPrimeiroAcesso`: "Nova senha" e "Repita a nova senha";
  - `FormularioDaTroca`: "Senha atual", com `current-password`, e os mesmos dois campos.
  - Os dois mandam à API o que o schema devolve. Os campos da nova senha (`CamposDaNovaSenha`, com `new-password`), o erro geral e o botão são os mesmos nos dois. Cada formulário leva o e-mail de quem troca num campo escondido, com `autocomplete="username"`.
- **A página** (`SenhaPage.tsx`) escolhe o formulário pelo `trocarSenha` do `/auth/me` ao abrir e fica assim até sair. O título da aba acompanha o da página ("Crie a sua senha | FHDOD" ou "Trocar senha | FHDOD"). "Sair", no primeiro acesso, e "Voltar ao painel", na troca pelo menu, continuam como estavam.
- **`api.ts`:** o `trocarSenha` recebe o corpo do contrato (`CorpoDe<'/api/v1/auth/senha', 'patch'>`), em que `senhaAtual` é opcional.
- **`aplicarErroDaApi`** (`lib/salvar.ts`) passou a pedir do formulário só o `getValues` e o `setError`, que é o que ele usa. Assim aceita também um formulário cujo schema devolve outra forma (o corpo da troca).
- **Ajuda**, na seção "Senha": o tópico novo "Primeiro acesso" (basta digitar a senha nova duas vezes; a entrada com a provisória vale por 30 minutos), e o "Trocar a senha" agora conta que ali o painel pede também a senha atual, e por quê.
- **Tipos do contrato:** `pnpm api:tipos` a partir do `openapi.json` da `develop` da API. Além do `senhaAtual` opcional, vieram as mudanças dos tickets 26 e 27 de lá, entre elas a ação `exclusao_de_tela_de_tv`, que ganhou nome em `lib/rotulos.ts` ("Excluiu a tela de TV") e lugar no grupo "Telas de TV" do filtro do registro de ações. Sem o nome, o `pnpm typecheck` quebra, como o `AGENTS.md` prevê.
- **README:** a frase do primeiro acesso, em "Como rodar".

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| Um formulário para cada caso, cada um com o próprio schema, em vez de esconder o campo da senha atual | O critério pede que o primeiro acesso não tenha o campo. Com um schema por formulário, o React Hook Form só conhece os campos que existem, e os tipos seguem o schema sem conversão forçada. O que se repete (os campos da nova senha, o erro geral e o botão) ficou em peças que os dois usam |
| O schema devolve o corpo do envio (`transform`), e o formulário o manda como veio | O que vai para a API sai de um lugar só: o teste do schema confere o corpo que o formulário envia. Os testes do front rodam no Node, sem navegador (`environment: 'node'`); com o corpo saindo do schema, não foi preciso trazer jsdom e Testing Library para conferir o envio |
| A página fica no modo em que abriu | Depois da troca, o `/auth/me` novo chega sem o `trocarSenha` antes de a página sair para o painel. Se a página seguisse o valor da hora, o campo "Senha atual" apareceria por um instante no meio da troca |
| O front não confere se a nova senha é diferente da provisória | O front não guarda a provisória: ela foi digitada no login e não fica em lugar nenhum. Quem confere é a API (ticket 29 de lá), e o erro dela vai para o campo "Nova senha" pelo `aplicarErroDaApi`, com o foco nele. Na troca pelo menu, a comparação com a senha atual continua no front, só para avisar antes do envio |
| O e-mail num campo escondido (`autocomplete="username"`, `hidden`) | É o que os gerenciadores de senha usam para saber de qual conta é a senha nova: sem ele, o navegador pode oferecer a senha nova sem saber onde guardá-la. Com `hidden`, o campo não aparece, não recebe o foco do Tab e fica fora do leitor de tela |
| Nenhum código novo para a sessão que acaba | O `comToken` já faz o que o critério pede: o `PATCH` leva 401, a renovação também, a sessão acaba nesta aba e o `ExigeSessao` leva ao login, como em qualquer sessão. Um teste novo do `api.ts` cobre esse caminho na troca do primeiro acesso, e a Ajuda conta o porquê dos 30 minutos, para a volta ao login não pegar a pessoa de surpresa |
| "30 minutos" escrito na Ajuda | Quem vê a tela de entrada de novo no meio do primeiro acesso precisa saber que é o prazo da senha provisória, e não um erro. O número é o da API (`VALIDADE_DA_SESSAO_PROVISORIA_MS`): mudou lá, muda o texto aqui, como os textos dos indicadores |
| O `aplicarErroDaApi` pede só o `getValues` e o `setError` | O `UseFormReturn` de um formulário com `transform` tem outro tipo de saída e não passava no tipo de antes, que pedia o formulário inteiro. A função continua igual para as outras telas |
| O nome "Excluiu a tela de TV" para a ação nova do registro | A ação veio com os tipos regenerados, e sem nome o typecheck quebra. O texto segue o padrão das outras ações de telas de TV e é o mesmo da branch `feat/17-exclusao-de-telas-de-tv`, que também regenera os tipos: as duas branches mudam essas linhas do mesmo jeito, e a que entrar depois não tem conflito nelas |

## Ferramentas e skills usadas

- Claude Code, numa worktree própria (`../fhdod-satisfacao-web-20`), porque a pasta do repositório estava com outra tarefa em andamento (ticket 17).
- **A API da `develop`** (`8f3a913`, com o ticket 29), na porta 3344, com um banco descartável (`satisfacao_e2e_senha`, no container de testes) e o seed base. O Super Admin do seed entra com a senha provisória. O token de acesso dessa API durava 60 segundos (`ACCESS_TOKEN_TTL=60s`), para dar para testar o fim da sessão. O front rodou pelo Vite da worktree, na porta 5184.
- O navegador do Claude Code, para os fluxos com teclado e mouse; o Playwright, para os prints no tamanho exato.
- A skill `web-design-guidelines`, com as regras baixadas no dia. Nos arquivos desta entrega:

  | Regra | Resultado |
  | --- | --- |
  | Campos com `autocomplete` e `name`, rótulo clicável, `type` certo, colar liberado | Atendem: `current-password` e `new-password` nas senhas, `username` no e-mail escondido, rótulos com `htmlFor` (`CampoTexto`) |
  | Erros junto do campo, com o foco no primeiro | Atendem: o do front e o da API vão para o campo, com o foco nele; o erro geral tem `role="alert"` |
  | Botão de enviar só desativado durante o envio, com "…" | Atende: "Salvando…" enquanto o envio está em andamento |
  | Campo com `value` precisa de `onChange` | O e-mail escondido tem `readOnly`, que o React aceita no lugar do `onChange` |
  | Aspas curvas | Não aplicada: a página da Ajuda usa `&quot;` em todos os nomes de botão, e o tópico novo seguiu o mesmo |
  | "Title Case" nos títulos | Não se aplica: em português, só a primeira letra é maiúscula, como no resto do sistema |

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` sem erros. Os testes são 260, em 36 arquivos; 16 deles são novos:
  - `auth/schemas.test.ts`: o primeiro acesso sai como o corpo da troca, só com `novaSenha`, mesmo se vier uma `senhaAtual` junto, e o `zodResolver` entrega ao formulário esse mesmo corpo; a regra da nova senha e a confirmação valem igual; a troca pelo menu sai com a senha atual, pede a senha atual e recusa a nova igual à atual;
  - `auth/components/FormulariosDaSenha.test.tsx`: o formulário do primeiro acesso tem só "Nova senha" e "Repita a nova senha", os dois com `new-password`, e nenhum `senhaAtual` nem `current-password`; o da troca pelo menu continua com "Senha atual" (`current-password`) antes deles; os dois levam o e-mail escondido com `username`;
  - `auth/api.test.ts`: no primeiro acesso, o `PATCH` vai só com `novaSenha` e a sessão volta sem o `trocarSenha`; pelo menu, vai com a senha atual; o 400 da nova senha igual à provisória chega com o detalhe em `novaSenha`; com a sessão provisória vencida, a troca leva 401, a renovação também, e a sessão acaba nesta aba;
  - `lib/salvar.test.ts`: no formulário do primeiro acesso, "A nova senha precisa ser diferente da provisória." vai para `novaSenha`, com o foco, e um erro em `senhaAtual`, campo que não está na tela, vira a mensagem geral.
  - **Os testes pegam o erro:** com o campo da senha provisória de volta no formulário do primeiro acesso e com a confirmação indo junto no corpo, três testes falharam. Os arquivos foram restaurados de uma cópia.
- **No navegador, contra a API e o banco descartável:**
  - **Primeiro acesso, em 1366×768:** o login levou a "Crie a sua senha", com só os dois campos. O e-mail escondido tem `display: none` e fica fora do Tab. Com a provisória como nova senha, digitada pelo teclado e enviada com Enter, a API recusou, e "A nova senha precisa ser diferente da provisória." apareceu embaixo de "Nova senha", com o foco no campo. Com uma senha válida, o painel abriu. No banco, a troca entrou no registro de ações com `{"semSenhaAtual": true}`, e a conta ficou com `trocar_senha` falso.
  - **Troca pelo menu, em 1366×768:** "Trocar senha", no menu do nome, abriu a página com "Senha atual", "Nova senha" e "Repita a nova senha". Com a senha atual errada, "A senha atual não confere." apareceu no campo da senha atual, com o foco nele.
  - **Primeiro acesso, em 360×740:** sem rolagem horizontal, e o "Salvar nova senha" com 48 px de altura. A confirmação diferente, enviada com clique, mostrou o erro do front no campo da confirmação; corrigida, a troca levou ao painel.
  - **A sessão da senha provisória que acaba:** com a conta de volta na senha provisória (pelo banco) e um login novo, o refresh gravado vencia em 30 minutos. O teste venceu esse refresh no banco e esperou o token de acesso vencer (60 s). Ao enviar a nova senha, o `PATCH` levou 401, a renovação também, e o painel voltou para a tela de entrada.
  - **Ajuda**, seção "Senha", em 1366×768 e 360×740: os três tópicos, sem rolagem horizontal.
- **O toque** foi testado no tamanho do celular do navegador, que manda os toques como cliques; não houve teste num celular de verdade. A tela só usa campos e botões nativos, sem nada próprio do toque.
- **Prints para o PR**, em `prints-ticket-20/`, ao lado dos repositórios (fora do Git): o primeiro acesso, com e sem o erro da API, e a troca pelo menu, em 1366×768 e 360×740, e a seção "Senha" da Ajuda nos dois tamanhos.

## O que mudou em relação ao plano

- **O teste do envio** confere o corpo pelo schema, pelo `zodResolver` e pelo `api.ts`, e não clicando no formulário desenhado: os testes do front rodam no Node, sem navegador. O formulário manda à API exatamente o que o schema devolve (decisão acima), e o envio pela tela foi conferido no navegador, pelo registro de ações da API.
- **Fora do ticket, por causa dele:**
  - o e-mail escondido para o gerenciador de senhas, nos dois formulários;
  - o tipo do `aplicarErroDaApi`, que agora pede só o que usa;
  - o nome da ação `exclusao_de_tela_de_tv`, que veio com os tipos regenerados;
  - a frase do primeiro acesso no README.

## Pendências e dúvidas

- **O menu "Acessibilidade" não aparece em `/painel/senha`**, nem no primeiro acesso nem na troca pelo menu. O `AGENTS.md` o pede no topo do painel, da pesquisa e do login, e essa página fica fora do layout do painel. Já era assim antes deste ticket; quem entra pela primeira vez com o texto pequeno demais não tem como aumentá-lo antes de criar a senha. Fica como sugestão de ticket.
- **"Sem a senha atual" no registro de ações:** a API grava `semSenhaAtual` nos dados da troca, mas o `GET /auditoria` não devolve esses dados. Para a linha dizer que a troca foi a do primeiro acesso, o contrato precisaria trazer o campo.
- **Branch `feat/17-exclusao-de-telas-de-tv`:** muda o `schema.d.ts`, o `rotulos.ts` e o `filtros.ts` da auditoria do mesmo jeito que esta. A que entrar depois na `develop` não tem conflito nesses arquivos; quem revisar confere o merge.
- **Revisão:** o PR entra na `develop` com a aprovação de outra pessoa do time. Depois do merge, a issue #34 é fechada à mão.
- **Prints do PR:** entram arrastados para o PR no GitHub, porque o `gh` não anexa imagens.

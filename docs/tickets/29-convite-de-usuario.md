# 29 — Convite de usuário: mensagem pronta para o WhatsApp e criação da senha pelo link

**Issue:** [#73](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/73). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** Chamar um funcionário para o painel passa a ser: criar o usuário, copiar a mensagem pronta, colar no WhatsApp e passar o código. A pessoa abre o link, digita o código, cria a senha e já entra.

São duas telas: o convite, para quem cria a conta em Usuários, e a página pública `/convite`, para quem recebe. As rotas e as regras de segurança são do ticket 36 da API (GabrielPittaBr/fhdod-satisfacao-api#78). O card que aparece no WhatsApp é o ticket 30 (#74), e este aqui não espera por ele.

**Bloqueado por:** API 36 — Convite de usuário: link de uso único com código no lugar da senha provisória ([GabrielPittaBr/fhdod-satisfacao-api#78](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/78)), `done` na `develop` de lá.

**Status:** in-progress

**Critérios de aceite:**

**Em Usuários, para o Super Admin**

- [ ] Depois de "Criar usuário", a janela do convite toma o lugar da janela da senha provisória, com dois passos: **1. Mande a mensagem**, com a prévia do texto e "Copiar mensagem"; **2. Passe o código**, com os 6 números em destaque e "Copiar código".
- [ ] **O código não vai na mensagem**, e a tela diz por quê em uma frase: "Passe o código por ligação ou pessoalmente. Se não der, mande em outra mensagem. Assim, quem receber só o link não entra.".
- [ ] A mensagem, com o primeiro nome de quem recebe, o nome de quem está logado e o prazo no horário de Brasília. O link fica sozinho na linha e é o único do texto:

  ```text
  Olá, Ana! Aqui é Carlos Lima, da FHDOD.

  Seu acesso ao painel da pesquisa de satisfação está pronto. Abra o link, digite o código que eu vou te passar e crie a sua senha:

  https://<endereço do site>/convite#<token>

  O link vale até 13/12 às 18:40 e só funciona uma vez. Não encaminhe esta mensagem.
  ```

- [ ] A mensagem não leva o código, o e-mail, o perfil nem os setores. O texto é montado numa função própria, com teste.
- [ ] A janela avisa que o link e o código não aparecem de novo e que, se forem perdidos, dá para gerar outro convite. O aviso de que os setores não foram salvos continua como hoje.
- [ ] Na lista, o selo mostra a situação que a API manda: "Convite pendente, vale até 13/12 às 18:40", "Convite vencido" ou "Convite bloqueado por códigos errados". "Com senha provisória" fica para quem tem `trocarSenha` sem convite.
- [ ] "Gerar novo convite" aparece nas contas ativas que ainda não criaram a senha. Pede confirmação, dizendo que o link anterior (ou a senha provisória) deixa de valer, e abre a mesma janela.

**Em `/convite`, para quem recebe**

- [ ] Rota pública, fora do `/painel`, carregada sob demanda. O token vem do que está depois do `#`, como o da TV. Sem ele, a página diz que o link veio incompleto e pede para copiar o link inteiro.
- [ ] Primeiro passo, o código: um campo só, com teclado numérico no celular (`inputmode="numeric"`, `autocomplete="one-time-code"`), que aceita colar com espaço. Abrir a página não chama a API.
- [ ] Segundo passo, a senha: só depois do código certo, com "Olá, Ana", o e-mail que será o login e os mesmos campos e regras do primeiro acesso de hoje (`CamposDaNovaSenha`), inclusive o e-mail escondido para o gerenciador de senhas.
- [ ] Ao salvar, a pessoa já está dentro, em `/painel`. O endereço do convite é substituído no histórico. Se havia outra sessão aberta no navegador, ela e o que já tinha carregado são esquecidos.
- [ ] Código errado aparece no campo, com as tentativas que restam. Convite que não vale mais, limite de tentativas e falta de internet têm cada um a sua mensagem, com o que fazer. Se o convite vencer entre os dois passos, a página explica.
- [ ] "Já criei a minha senha", com o link para `/login`, aparece nos dois passos e nos erros: muita gente vai tocar de novo no link da conversa no dia seguinte.
- [ ] O token, o código e a senha ficam só na memória da página: nada no `localStorage`, no `sessionStorage`, no `console` ou na query string. Recarregar volta para o código.

**Geral**

- [ ] Registro de ações com os nomes das ações novas (`geracao_de_convite` e `aceite_de_convite`), sem token nem código.
- [ ] Ajuda: "Primeiro acesso" passa a explicar o convite, e quem gerencia usuários ganha o passo a passo de convidar alguém. A senha provisória fica só em "Esqueceu a senha?".
- [ ] Tipos da API regenerados (`pnpm api:tipos`). Testes do `api.ts`, da mensagem, dos dois passos, de cada erro, do link sem token e dos selos da lista.
- [ ] Conferido de ponta a ponta com a API de verdade, colando a mensagem numa conversa do WhatsApp: o link inteiro fica clicável e abre no celular com o token.
- [ ] As telas funcionam em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado. Os erros e a troca de passo são anunciados ao leitor de tela, com o foco no lugar certo, e as telas passam pela revisão da skill `web-design-guidelines`.
- [ ] `AGENTS.md` (hoje diz que o único token que aparece num endereço é o da TV), README e plano do front atualizados. `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`, com prints no PR.

**Fora deste ticket:**

- **O card do link no WhatsApp**: ticket 30 (#74). Até lá, o WhatsApp mostra o título da página, como hoje.
- **Botão "Abrir no WhatsApp"** (`wa.me`): o texto, com o token, iria no endereço de outro site. Copiar e colar não tem esse problema.
- **Envio automático** por e-mail ou WhatsApp.
- **"Redefinir senha"** continua com a senha provisória.

**Branch:** `feat/29-convite-de-usuario`, criada a partir da `develop` atualizada. O PR volta para a `develop`.

# 25 — Pedidos de retorno no painel: assumir, registrar as ligações e encerrar

**Issue:** [#67](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/67). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** A página de pedidos de retorno (`/painel/contatos`) passa a ser a fila de trabalho da Ouvidoria. Hoje ela só mostra o número de quem pediu o contato; ninguém sabe se alguém já ligou nem o que foi conversado. Com este ticket, cada pedido mostra se está na fila, com quem está ou se já foi encerrado:

- quem vai ligar toca **Assumir**, e o pedido sai da fila das outras pessoas;
- depois de cada ligação, **registra** se a pessoa atendeu e como foi a conversa;
- no fim, **encerra** o pedido com uma mensagem, que todo mundo vê no lugar do pedido aberto: "Encerrado por Maria Souza em 07/12 às 15:10 — Conversamos com a pessoa: paciente atendido, explicamos o horário de visitas."

As regras vêm da API (ticket 32 de lá, GabrielPittaBr/fhdod-satisfacao-api#72): o front não decide sozinho quem pode o quê, só esconde o que a pessoa não pode fazer.

**Bloqueado por:** API 32 — Atendimento dos pedidos de retorno: assumir, registrar as ligações e encerrar ([GabrielPittaBr/fhdod-satisfacao-api#72](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/72), PR #74 de lá), `done` na `develop` de lá.

**Status:** done

**Critérios de aceite:**

- [x] No topo da página, um filtro em abas: **Na fila** (`NOVO` e `PENDENTE`), **Comigo** (`meus=true`), **Em atendimento** (`EM_ATENDIMENTO`, de qualquer pessoa), **Encerrados** (`RESOLVIDO`) e **Todos**. A aba fica na URL (`?aba=fila`), para o link e o "voltar" do navegador funcionarem, e a paginação recomeça ao trocar de aba. Sem aba na URL, abre em "Comigo" se a pessoa tem algum pedido, e em "Na fila" se não tem.
- [x] Cada cartão mostra, além do que já mostra hoje, a situação numa linha: "Na fila desde 06/12 às 14:20" (`NOVO`); "De volta à fila: 2 ligações, a última em 06/12 às 16:05, sem resposta" (`PENDENTE`); "Com Maria Souza desde 07/12 às 09:10 · 1 ligação" (`EM_ATENDIMENTO`); ou, no encerrado, o desfecho, a mensagem, quem encerrou e quando.
- [x] **Assumir** aparece nos pedidos `NOVO` e `PENDENTE`. Ao assumir, o pedido some da fila e aparece em "Comigo". Se outra pessoa assumiu antes (409), o aviso mostra a mensagem da API ("Maria Souza já assumiu este pedido.") e a lista se atualiza sozinha.
- [x] **Revelar telefone** só aparece no pedido que está com a própria pessoa e, para o Super Admin, em todos, com a confirmação de hoje. Nos outros, o lugar do botão diz "Assuma o pedido para ver o telefone". O número revelado continua só na memória da tela. *Adaptado: "Assuma o pedido para ver o telefone" aparece só nos pedidos da fila. No que está com outra pessoa, "Só quem está com o pedido vê o telefone"; no encerrado, "Pedido encerrado: o telefone não aparece mais", porque nesses dois não há o que assumir.*
- [x] **Registrar ligação**, no pedido que está comigo, abre um diálogo com o resultado em opções grandes ("Atendeu", "Não atendeu", "Caixa postal", "Número errado") e a caixa "Como foi a conversa?", obrigatória quando a pessoa atendeu, com o contador ("120 de 2.000 letras"). Depois de gravar uma ligação "Atendeu", o diálogo oferece **Encerrar o pedido agora**, que abre o encerramento com "Conversamos com a pessoa" já marcado.
- [x] **Encerrar**, no pedido que está comigo, abre um diálogo com o desfecho ("Conversamos com a pessoa", "Não conseguimos contato", "Número errado") e a mensagem obrigatória, com um exemplo no placeholder ("Paciente atendido. Explicamos o horário de visitas e ele agradeceu o retorno."). Se a API recusar, por exemplo "Conversamos com a pessoa" sem nenhuma ligação atendida, a mensagem dela aparece no diálogo, sem perder o que foi escrito. Encerrado, o pedido vai para "Encerrados".
- [x] **Devolver para a fila**, no pedido que está comigo, pede confirmação e um motivo opcional. O Super Admin vê **Liberar** nos pedidos das outras pessoas, com a mesma confirmação, para quando alguém sai de férias ou deixa o hospital.
- [x] **Ver histórico** mostra o histórico do pedido (`GET /contatos/:id`), do mais antigo para o mais recente: quem assumiu, cada ligação com o resultado e o que foi escrito, as devoluções e o encerramento, cada um com nome, data e hora.
- [x] Os botões de ação aparecem só para quem tem `contatos:gerenciar` (hoje, o Super Admin e a Ouvidoria, os mesmos que veem a página). A API continua decidindo: um 403 ou 409 dela vira aviso com a mensagem que ela mandou, e a lista se atualiza.
- [x] O que foi escrito sobre a conversa é dado do paciente: fica só na tela, não vai para o `localStorage` nem para o console. Os diálogos lembram, numa linha discreta, de escrever só o necessário para o atendimento.
- [x] A Ajuda, na seção de pedidos de retorno, explica assumir, revelar o telefone, registrar a ligação, devolver e encerrar.
- [x] Tipos da API regenerados (`pnpm api:tipos`) depois da API 32. Testes do `api.ts` (assumir, ligação, devolver, encerrar, detalhe e os filtros da lista) e da regra que decide as ações de cada cartão (status, responsável e perfil).
- [x] A página funciona em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado. Os diálogos levam o foco ao primeiro campo e o devolvem ao botão que os abriu, e a troca de situação do pedido é anunciada ao leitor de tela. Passa pela revisão da skill `web-design-guidelines`.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

**Fora deste ticket:**

- **Número de pedidos na fila no menu lateral** e alerta de pedido parado há muito tempo.
- **Reabrir um pedido encerrado** e **passar um pedido direto para outra pessoa**, que também ficam fora da API 32.
- **Situação do retorno no detalhe da resposta**, além do rótulo de status que ele já mostra.

**Branch:** `feat/25-atendimento-dos-pedidos-de-retorno`, criada a partir da `develop` atualizada. O PR volta para a `develop`.

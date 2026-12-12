# Pedidos de retorno no painel: assumir, registrar as ligações e encerrar

10/12/2026 · Agente (Claude Code)

> Ticket [25](../tickets/25-atendimento-dos-pedidos-de-retorno.md), issue [#67](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/67). Depende do ticket 32 da API ([GabrielPittaBr/fhdod-satisfacao-api#72](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/72), PR #74 de lá), `done` na `develop` de lá.
>
> A página de pedidos de retorno (`/painel/contatos`) só mostrava quem pediu o contato. Agora ela é a fila de trabalho da Ouvidoria: quem vai ligar assume o pedido, revela o telefone, registra cada ligação e encerra com uma mensagem, que todos veem no lugar do pedido aberto.

## O que foi feito

- **Tipos do contrato:** `schema.d.ts` gerado de novo, do `openapi.json` da `develop` da API (`7764c3a`). As quatro ações novas do registro de ações ganharam nome em `lib/rotulos.ts` e um grupo no filtro "Ação", "Pedidos de retorno", que recebeu também a revelação do telefone.
- **`features/contatos/api.ts`**, uma função por rota: `listarContatos` (com os filtros da aba), `buscarContato`, `assumirPedido`, `registrarLigacao`, `devolverPedido`, `encerrarPedido` e `revelarTelefone`.
- **Abas no endereço** (`abas.ts` e `useAba`): "Na fila", "Comigo", "Em atendimento", "Encerrados" e "Todos". A paginação recomeça ao trocar de aba. Sem aba no endereço, abre em "Comigo" para quem tem algum pedido e em "Na fila" para quem não tem.
- **Cartão do pedido** (`CartaoDoPedido`): a situação numa linha, os botões de quem pode agir, o desfecho e a mensagem do encerrado e o "Ver histórico", que abre no próprio cartão.
- **Regras da tela** (`atendimento.ts`): uma função decide os botões de cada cartão, pelo status, por quem está com o pedido e pelo perfil.
- **Diálogos** (`DialogoDoAtendimento`): registrar a ligação, encerrar, devolver e liberar. Depois de uma ligação atendida, a mesma janela oferece "Encerrar o pedido agora", com "Conversamos com a pessoa" já marcado.
- **Peças do painel:** o `DialogoFormulario` virou duas peças (`JanelaDoFormulario` e `FormularioDaJanela`), para um diálogo trocar de passo sem fechar; o `CampoTextoLongo` tem o contador ("120 de 2.000 letras"); o `useVoltaDoFoco` ganhou uma reserva; e o `useSalvar` ganhou o `dadoDoPaciente`.
- **Ajuda, menu e docs:** a seção dos pedidos de retorno explica cada passo; a descrição do menu, a do perfil da Ouvidoria, o `AGENTS.md`, o README e o plano do front acompanham.
- **Testes:** os `api.ts` com cada rota e os filtros de cada aba, as regras de cada cartão por perfil, as frases da situação e do histórico, a validação dos formulários (com o limite de letras conferido contra o contrato) e o cartão desenhado.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| As abas são links, e a aba escolhida pela página vai para o endereço, no lugar do que estava lá | O link pode ser mandado a outra pessoa, e o "voltar" volta à aba de antes. Sem a escolha no endereço, assumir o primeiro pedido da fila trocaria a página para "Comigo" no meio do trabalho |
| O Super Admin é reconhecido pelo perfil | O ticket pede a regra por perfil, e a API também decide assim. Nenhuma permissão do `/auth/me` separa o Super Admin da Ouvidoria nos pedidos de retorno. O `AGENTS.md` registra a exceção |
| Os diálogos ficam na página, e não no cartão | O pedido pode sair da lista com o diálogo aberto, como quando o Super Admin o libera. Dentro do cartão, o diálogo sumiria com o que a pessoa escreveu |
| Um toque fora não fecha os diálogos com texto | No celular, é fácil tocar fora sem querer e perder o relato de uma ligação que não se repete. O X, o "Cancelar" e o Esc continuam fechando |
| Depois de cada ação, o foco vai para o cartão ou para a contagem da aba | O botão usado sai da tela com o pedido, e quem usa teclado ou leitor de tela voltaria ao começo da página. A contagem é um `role="status"`, e o aviso diz para onde o pedido foi |
| O número revelado some quando a pessoa deixa de estar com o pedido | O telefone é de quem vai ligar. Devolvido, liberado ou encerrado, o cartão volta ao número mascarado, mesmo com o completo ainda na memória da tela |
| O que foi escrito sai da memória do TanStack Query assim que a gravação termina, e o histórico, quando se fecha | É dado do paciente. O padrão guardaria as duas coisas por cinco minutos. O telefone revelado já era assim |
| "Resolvido" virou "Encerrado" no selo | A aba, o botão e a frase do cartão dizem "encerrar". E um pedido que termina em "Não conseguimos contato" não foi resolvido |
| "Com Maria Souza (você)" no próprio pedido | Nas abas "Em atendimento" e "Todos", a pessoa acha os seus sem procurar pelo nome |
| O ano só aparece nas datas de outro ano, e a hora é a de Brasília | O ticket pede "06/12 às 14:20". Em janeiro, um pedido de dezembro sem o ano ficaria ambíguo |

## Ferramentas e skills usadas

- Claude Code, lendo a issue, o ticket e o registro da API, o `openapi.json` e as telas de Respostas, Escalas e Registro de ações, que serviram de molde.
- A API da `develop` com um banco descartável no PostgreSQL de testes do Docker, o seed e os dados de demonstração.
- O painel de navegador do Claude Code e um Edge sem janela, para os fluxos, os toques e os prints.
- A skill `web-design-guidelines`, com as regras atuais buscadas na fonte. Três problemas foram achados e corrigidos na revisão e nos testes:
  - o foco se perdia quando a API respondia antes de a confirmação do telefone terminar de fechar;
  - a barra de baixo do celular cobria o número que acabava de receber o foco;
  - o erro da API no desfecho não levava o foco para a opção recusada.

## Como foi verificado

- **Testes:** 459 em 49 arquivos, todos passando, com `pnpm lint`, `pnpm typecheck` e `pnpm build`. Das 14 mutações feitas nas regras, nas abas, na validação e no cartão, os testes pegaram as 14.
- **Ouvidoria, 1366×768, com o teclado:** abrir em "Comigo"; assumir (o pedido sai da fila e aparece em "Comigo"); revelar o telefone; registrar uma ligação atendida, com os avisos de campo vazio; encerrar a partir da oferta; ver o pedido em "Encerrados", com a mensagem e o histórico.
- **Conflitos, com o Super Admin agindo pela API ao mesmo tempo:** assumir um pedido já assumido mostrou "Paulo Klein já assumiu este pedido.", e a lista se atualizou. Registrar a ligação de um pedido liberado com o diálogo aberto mostrou "Assuma o pedido antes de registrar a ligação.", sem apagar o texto.
- **Encerramento recusado:** sem ligação atendida, a mensagem da API apareceu embaixo das opções, com o texto no lugar.
- **Super Admin:** os botões de cada situação, "Liberar" no pedido da Ouvidoria e as ações no registro de ações, sem os textos.
- **Endereço:** o "voltar" passa pelas abas na ordem, e a página 2 de "Encerrados" volta para a 1 ao trocar de aba.
- **360×740:** o fluxo inteiro com eventos de toque, sem rolagem para o lado, também com o texto em 130%. Não foi testado num celular de verdade nem com um leitor de tela.
- **Navegador:** `localStorage` e `sessionStorage` vazios depois de tudo, e no console só os 400 e 409 provocados.

## O que mudou em relação ao plano

- **O lugar do "Revelar telefone":** o ticket pede "Assuma o pedido para ver o telefone" em todos os pedidos que não estão com a pessoa. A frase ficou só nos da fila. No que está com outra pessoa, "Só quem está com o pedido vê o telefone"; no encerrado, "Pedido encerrado: o telefone não aparece mais". Nesses dois não há o que assumir, e a API também responde outra coisa (registro de lá, de 09/12).
- **A revisão da skill, o que não foi aplicado:**
  - a página da lista no endereço: fica em memória, como em Respostas e no Registro de ações;
  - o aviso ao fechar um diálogo com texto: o X, o "Cancelar" e o Esc são escolhas da pessoa, e o toque fora já não fecha;
  - as reticências no fim do exemplo da mensagem, que tem o texto que o ticket pede.

## Pendências e dúvidas

- **Publicar junto com a API:** com a API 32 no ar e o front de antes, a Ouvidoria não consegue revelar telefones, porque não há como assumir um pedido.
- **A ordem da fila:** a API manda do pedido mais recente para o mais antigo. Numa fila de trabalho, quem espera há mais tempo talvez deva vir primeiro. É uma mudança na API, a combinar com o hospital.
- **Na lista aberta, o pedido que outra pessoa assume só sai da fila na próxima leitura.** Quem tentar assumi-lo recebe o aviso, e a lista se atualiza.

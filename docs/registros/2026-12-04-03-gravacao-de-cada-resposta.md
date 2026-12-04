# Pesquisa grava cada resposta na hora, e o painel mostra as avaliações interrompidas

04/12/2026 · Agente (Claude Code)

> Ticket [24](../tickets/24-gravacao-de-cada-resposta.md), issue [#38](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/38). Depende do ticket 30 da API ([GabrielPittaBr/fhdod-satisfacao-api#55](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/55), PR #63 de lá), `done` na `develop` de lá.
>
> A pedido do professor, a pesquisa deixa de guardar as respostas na memória até a nota de 0 a 10: a avaliação nasce na primeira resposta, cada resposta seguinte é gravada no toque, em segundo plano, e a nota conclui a avaliação. Quem para no meio deixa as respostas que deu. No painel, essas avaliações aparecem em Respostas com um selo, e o NPS passa a vir com o número de quem deu a nota.

## O que foi feito

- **Tipos do contrato:** o `schema.d.ts` foi gerado de novo, do `openapi.json` da `develop` da API (`cc8604d`, depois do merge das PRs #63 e #64 de lá; a #64 não mudou o contrato). Entraram as três rotas novas (`PUT` e `DELETE /publico/respostas/:id/itens/:perguntaId` e `PUT /publico/respostas/:id/nps`), o `concluida` e a `chaveDaPesquisaGeral` nos envios, o `nps` opcional na criação, o `situacao` e o `concluida` nas respostas, com a nota `null` na interrompida, e o `avaliacoes` no resumo. O `tipos.ts` ganhou o `AvaliacaoGravada`.
- **`features/pesquisa/api.ts`:** `gravarResposta` (`PUT` do item), `apagarResposta` (`DELETE` do item) e `gravarNota` (`PUT` da nota), todas com o token da avaliação no `X-Complemento-Token`. O `enviarResposta` serve à criação, sem a nota, e ao envio com tudo, com a nota. As gravações do meio vão com `keepalive` (a última resposta chega mesmo se a pessoa fechar a página logo depois) e com o sinal com que a nota as cancela.
- **`features/pesquisa/gravacao.ts`, novo e só com contas puras:**
  - o que a API já tem de cada setor (`gravados`: o `id`, o token, o dia e o turno com que a avaliação nasceu e as respostas confirmadas) e as avaliações deixadas para trás (`descartados`);
  - `proximaGravacao`, que compara o que está na tela com o que a API confirmou e diz o que falta: `criar` (a primeira resposta do setor, com as que já houver), `gravar`, `apagar` ou `recomecar`;
  - `aposGravar` e `aposFalhar`, que o redutor usa quando a API responde.
- **`fluxo.ts`:** o estado ganhou os `gravados`, os `descartados`, o `enviando` e o `isca`, e as ações `GRAVADA`, `GRAVACAO_FALHOU`, `RECOMECAR_GRAVACAO`, `ENVIAR` e `ENVIO_FALHOU`.
  - `respostasParaGravar` decide o valor de cada resposta: na etapa do motivo, a nota tocada já vale, mas o texto só vai quando a pessoa continua, pula ou volta, e não a cada letra.
  - `montarConclusao` decide como a nota vai: pelo `PUT` da nota, quando a avaliação existe e a API já tem todas as respostas; se não, pelo envio com tudo de uma vez, com a mesma chave. O envio com tudo também é o plano B do `PUT` (o token venceu, por exemplo). Com o campo isca preenchido, vai sempre o envio com tudo, que a API recusa.
  - Com a nota a caminho, "Voltar" e a troca da nota não fazem nada, para a resposta da API não chegar a outra tela.
- **`fluxo-geral.ts`:** a `chaveDaPesquisaGeral`, criada no começo e mandada em cada criação e no envio geral. A avaliação de cada setor nasce na primeira resposta dele, com a chave do setor; o setor que sai da escolha tem as respostas apagadas; a nota vai para todos pelo envio geral, que conclui as avaliações que já nasceram e cria as outras.
- **`hooks/useGravacao.ts`, novo:** manda as gravações uma de cada vez, sempre a que o estado pede agora.
  - A gravação que falha (sem rede, servidor fora ou limite de pedidos) é tentada de novo depois de 1 s e de 3 s. Se continuar falhando, a fila espera o próximo toque ou a volta da rede (o evento `online`); um 4xx não se repete. O 401 pede um token novo na hora, pela criação com a mesma chave.
  - A nota não espera: a gravação do meio que estiver a caminho é cancelada, e o que ela não confirmou vai no envio com tudo.
  - `parar`, chamado no reinício do totem: o pedido que estava a caminho termina, sem nova tentativa e sem mudar o estado novo, e nada da pesquisa anterior é enviado.
- **`useFluxoPesquisa` e `useFluxoPesquisaGeral`:** ligam o `useGravacao`; a nota passa pelo TanStack Query, como antes, e o "Enviando…" vale desde o toque em "Enviar avaliação".
- **Respostas:** o selo "Parou antes da nota de 0 a 10" (`SeloInterrompida`, em `components/Selos.tsx`, com ícone e borda tracejada) e a nota vazia no cartão ("–", com "sem nota" para o leitor de tela); o filtro "Situação" (todas, concluídas ou interrompidas), no endereço (`?situacao=interrompidas`); e, no detalhe da interrompida, quantas perguntas a pessoa respondeu e qual foi a última.
- **Dashboard:** o NPS vem "em 206 notas de 0 a 10"; sem nenhuma nota no período, o cartão diz que ninguém chegou a ela, e a média e as notas baixas continuam. Embaixo, quantas avaliações pararam antes da nota, com "Ver as interrompidas". As notas baixas viram um percentual de todas as avaliações. A evolução, o NPS por setor e a tabela falam em notas de 0 a 10.
- **TV:** "em 206 notas de 0 a 10" na visão geral e "em 26 notas" na lista por setor.
- **Textos:** `dashboard/ajuda.ts` (filtros, NPS, média, notas baixas, evolução, categorias e NPS por setor) e a Ajuda do painel (indicadores, a pesquisa e a exportação das respostas). `AGENTS.md`, README e o plano do front contam a regra nova.
- **Testes:** 28 novos: 14 em `fluxo.test.ts`, 4 em `fluxo-geral.test.ts`, 1 em `dashboard/ajuda.test.ts`, 7 no `api.test.ts` da pesquisa, refeito na API de mentira com as rotas novas, e 2 no das respostas (o filtro `situacao` e o detalhe da interrompida). São 335 testes em 41 arquivos nesta entrega, e 385 em 45 depois do merge da `develop`, com as sugestões de resposta (ticket 19) e a demonstração pública.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| A próxima gravação é calculada do estado, comparando a tela com o que a API confirmou, em vez de uma fila de toques | A fila de toques precisa de regras para cada falha (a criação que não voltou, o token recusado, o toque repetido). Comparando os dois lados, cada gravação leva o valor atual, toques seguidos na mesma pergunta viram uma gravação só, e qualquer falha se resolve sozinha na gravação seguinte ou na nota. É também o que dá para testar sem rede: os testes conferem a próxima gravação depois de cada ação |
| As gravações saem na ordem das perguntas, e não na dos toques | Com o valor atual em cada gravação, a ordem não muda o resultado; ela só importa para a criação vir antes dos itens, o que o cálculo garante. Seguindo em frente, as duas ordens são a mesma |
| O motivo vai quando a pessoa continua, pula ou volta, e a nota vai no toque | A nota é a resposta, e conta mesmo se a pessoa parar na caixa do motivo. O texto, mandado a cada letra, encheria a API de pedidos e gravaria frases pela metade |
| Na nota, o envio com tudo quando falta qualquer coisa, e não as gravações pendentes antes do `PUT` | É um pedido só, com o estado final, que a API aplica numa transação: a pessoa espera menos e não há como uma gravação atrasada desfazer a nota. É o caminho que a API criou para isso (ticket 30 de lá) |
| A nota cancela a gravação do meio que estiver a caminho | A pessoa nunca espera as respostas anteriores. Se a gravação cancelada chegou à API, o envio com tudo a confirma; se não, a leva |
| O dia ou o turno trocados depois da primeira resposta dão outra avaliação, e as respostas da antiga são apagadas | A API não troca o dia nem o turno de uma avaliação, e o turno liga a avaliação à equipe do plantão (escalas). Sem isso, a avaliação ficaria no turno errado, ou as respostas contariam duas vezes |
| O setor que sai da escolha, na pesquisa geral, tem as respostas apagadas | "As respostas de um setor que saiu da escolha saem junto com ele" já era a regra da tela; sem o `DELETE`, elas ficariam no painel como uma avaliação interrompida de um setor que a pessoa desmarcou |
| As gravações do meio não passam pelo TanStack Query; a nota passa | Elas não têm estado na tela: o paciente não vê carregando nem erro, como o ticket pede. A nota mostra "Enviando…" e o erro, como hoje, pelo TanStack Query, que também espera a rede voltar antes de mandar |
| Depois de desistir, a fila volta no próximo toque ou na volta da rede, e não num relógio | No totem, a pessoa continua tocando; no celular, a nota leva tudo de qualquer jeito. Um relógio mandaria pedidos sem ninguém na tela |
| O reinício do totem deixa o pedido a caminho terminar, sem nova tentativa | É uma resposta que o paciente anterior deu; cancelar a perderia. Repetir depois do reinício seria reenviar algo da pessoa anterior, o que o ticket proíbe |
| "Interrompidas" no filtro e "Parou antes da nota de 0 a 10" no selo | No seletor, o texto longo era cortado; o selo, ao lado de cada avaliação, explica o que a palavra quer dizer |
| "em 26 notas", curto, na lista por setor do dashboard e da TV | Em 360 px, "em 26 notas de 0 a 10" apertava o nome do setor; na TV, o pior caso ("−100 em 1.234 notas de 0 a 10") pede 30,2 rem numa coluna de 26 e quebrava a linha. A visão geral e o cartão do NPS, logo antes, dizem que são as notas de 0 a 10 |

## Ferramentas e skills usadas

- Claude Code, lendo a issue, o ticket 30 e o registro da API, o `AGENTS.md`, o plano do front e os módulos da pesquisa, das respostas, do dashboard e da TV.
- O painel de navegador do Claude Code para as telas, e o Playwright para o navegador offline (`context.setOffline`).
- Uma API de teste na `develop` (worktree própria, porta 3354), num banco descartável no container de teste, com o seed e os dados de demonstração; o banco foi conferido pelo `psql` a cada passo.

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (335 testes) e `pnpm build` passaram, e cada commit passa sozinho no typecheck. Depois do merge da `develop` (sugestões de resposta e demonstração pública), os quatro passaram de novo, com 385 testes, e o `schema.d.ts` gerado do `openapi.json` da `develop` da API saiu igual ao do merge. As sugestões do motivo escrevem pela mesma ação da digitação: tocar numa não grava nada, e o motivo vai quando a pessoa continua.
- **Pesquisa de um setor, em 375×812:** a primeira resposta criou a avaliação (`POST`, `concluida: false`); a nota baixa gravou no toque, nenhuma letra do motivo saiu, e "Continuar" gravou o motivo; "Voltar" + "Pular" mandou o `DELETE`. Com a API parada, a resposta seguinte foi tentada três vezes (502) e a tela avançou sem aviso; com a API de volta, a nota foi pelo envio com tudo e concluiu a mesma avaliação com a resposta que tinha faltado. O complemento gravou com o token novo. No banco, cada passo bateu com a tela.
- **Navegador offline (Playwright, 360×740):** a resposta tocada sem rede foi tentada três vezes, a nota ficou em "Enviando…" enquanto o navegador estava offline e, com a rede de volta, a avaliação foi concluída com as duas respostas e a nota.
- **Pesquisa geral (`/avaliar`):** Raio-X e Pronto Atendimento ganharam cada um a sua avaliação na primeira resposta, e o envio geral concluiu as duas com a nota, sem duplicar.
- **Totem, em 768×1024:** com uma resposta sem gravar, o "Ainda está aí?" recomeçou a pesquisa, e nada da pessoa anterior foi reenviado; o paciente seguinte, depois de "Começar do início", ganhou outra avaliação, com outra chave.
- **Teclado, em 1366×768:** data, turno e o rostinho escolhidos com Tab e Enter; a resposta criou a avaliação.
- **Painel:** o dashboard em 1366×768 e 360×740 ("+51 em 206 notas de 0 a 10", as 22 que pararam antes e as notas baixas sobre as 228 avaliações), sem rolagem horizontal; "Ver as interrompidas" abriu Respostas com as mesmas 22, com o selo e a nota vazia; o detalhe em 1366×768 e 360×740.
- **TV, em 1920×1080:** a visão geral e a lista por setor, numa linha cada; o pior caso medido na própria página.

## O que mudou em relação ao plano

- O plano do front dizia que a resposta é gravada na confirmação da nota (etapa 4 da pesquisa). Agora cada resposta é gravada no toque, e a confirmação conclui a avaliação; o texto do plano foi atualizado.
- As gravações saem na ordem das perguntas, e não na dos toques, cada uma com o valor atual (ver as decisões).
- A TV não mostra quantas avaliações pararam antes da nota: o `GET /tv/indicadores` não manda o total de avaliações.

## Pendências e dúvidas

- **Recomeço do totem sem rede:** o recomeço busca a pesquisa de novo (para pegar perguntas mudadas), e sem rede mostra "Não deu para abrir a pesquisa". Já era assim antes deste ticket; vale decidir se o totem deveria seguir com a definição que já tinha.
- **Casos de borda que podem deixar uma avaliação interrompida a mais:** uma criação que chegou à API mas não voltou (queda no meio do pedido) e, depois, a troca do turno; ou, na pesquisa geral, um setor desmarcado enquanto a criação dele estava a caminho. Nos dois casos, a avaliação antiga fica com as respostas que tinha.
- **Sem rede, cada toque recomeça as tentativas:** é o que faz a resposta gravar assim que a rede volta, mas um paciente que pula várias perguntas offline gera uma rodada de tentativas por toque, uma de cada vez.
- **Onde as pessoas desistem:** o indicador com a pergunta em que as avaliações param ficou fora, como no ticket 30 da API.
- A revisão da skill `web-design-guidelines` não foi feita: as telas mudadas usam os mesmos componentes e padrões de antes (selo com ícone e texto, seletor com rótulo, a nota vazia com texto para o leitor de tela).
- **Dois tickets 24:** a demonstração pública (issue #49, aberta depois da #38) entrou na `develop` como ticket 24 (`24-demonstracao-publica.md`). Este ficou com o 24, como a issue #38 define; vale o time decidir se um deles muda de número.

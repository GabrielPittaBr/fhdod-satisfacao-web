# 24 — Pesquisa grava cada resposta na hora, e o painel mostra as avaliações interrompidas

**Issue:** [#38](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/38). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** Hoje a pesquisa guarda as respostas na memória e só envia tudo quando a pessoa confirma a nota de 0 a 10 (`montarEnvio`, em `fluxo.ts`). Quem desiste no meio não deixa nada. Com a API gravando cada resposta na hora (ticket 30 de lá), a pesquisa passa a gravar cada resposta no momento em que é dada. Assim, se alguém parar no meio, as respostas que deu já contam.

Para o paciente, nada muda na tela: a gravação corre por trás, e o toque continua avançando na hora. No painel, as avaliações interrompidas aparecem nas Respostas, e os números passam a dizer quantas pessoas chegaram à nota de 0 a 10.

**Bloqueado por:** API 30 — Pesquisa: cada resposta gravada na hora, mesmo sem chegar à nota de 0 a 10 ([GabrielPittaBr/fhdod-satisfacao-api#55](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/55), PR #63 de lá), `done` na `develop` de lá.

**Status:** done

**Critérios de aceite:**

- [x] A primeira resposta cria a avaliação (`POST /publico/setores/:slug/respostas`, com a data, o turno, o canal, a chave e o item), e as seguintes vão pelo `PUT` do item. "Pular" numa pergunta já respondida apaga a resposta (`DELETE`), e "Voltar" com outra nota grava a nova.
- [x] O toque avança na hora: a pessoa nunca espera a gravação para ir à próxima pergunta. As gravações saem uma de cada vez, na ordem dos toques (a criação antes dos itens), para uma resposta antiga não sobrescrever a nova. *Adaptado: a próxima gravação é calculada do estado, comparando o que está na tela com o que a API confirmou, e sai na ordem das perguntas, que é a dos toques quando a pessoa segue em frente. Cada gravação leva o valor que está na tela na hora em que sai, e não o do toque: uma resposta antiga nunca chega depois da nova, e toques seguidos na mesma pergunta viram uma gravação só.*
- [x] Gravação que falhou é tentada de novo, e o que não gravou vai junto na nota de 0 a 10, pelo envio com tudo de uma vez. O paciente só vê erro quando a nota de 0 a 10 não grava, como hoje.
- [x] Na nota de 0 a 10: `PUT` da nota quando a avaliação já existe, ou a criação com a nota, quando a pessoa pulou todas as perguntas.
- [x] Pesquisa geral (`/avaliar`): a avaliação de cada setor nasce na primeira resposta dele, e a nota vai para todos os setores escolhidos pelo envio geral, como a API pede.
- [x] O `id`, o token e as chaves ficam só na memória, no `useReducer` do fluxo: nada vai para o navegador. No totem, o "Ainda está aí?" e o reinício apagam a memória do aparelho, mas não o que já foi gravado na API.
- [x] No painel, Respostas mostra as avaliações interrompidas com um selo ("Parou antes da nota de 0 a 10") e a nota vazia, e ganha o filtro "Situação" (todas, concluídas ou interrompidas). O detalhe mostra até onde a pessoa foi. Se o ticket 22 (respostas em cartões) já entrou, o selo vai no cartão.
- [x] No dashboard e na TV, o número que acompanha o NPS é o de quem deu a nota de 0 a 10, com os campos que a API mandar. O resumo mostra também quantas avaliações pararam antes da nota. *Na TV, a API não manda o total de avaliações (só o `total` das notas de 0 a 10), então a TV não diz quantas pararam: só o dashboard. Na lista por setor, no dashboard e na TV, o número aparece curto ("em 26 notas"), porque a frase inteira apertava o nome do setor no celular e quebrava em duas linhas na TV.*
- [x] Os textos de ajuda acompanham a regra nova: `src/features/dashboard/ajuda.ts` (NPS, médias e notas baixas) e a Ajuda do painel explicam que as notas de 1 a 5 contam mesmo sem a nota de 0 a 10, e que o NPS conta só quem deu a nota. O `AGENTS.md` e o README contam que a pesquisa grava cada resposta na hora.
- [x] Testes: `fluxo.test.ts` e `fluxo-geral.test.ts` (a primeira resposta cria, as seguintes gravam, pular apaga, a falha vai junto na nota, o reinício não reenvia nada) e os `api.ts` com as rotas novas na API de mentira.
- [x] A pesquisa funciona em 360×740, em 1366×768 e no totem, também com a rede caindo no meio (navegador offline), e as telas do painel em 360×740 e 1366×768, sem rolagem horizontal, com toque, mouse e teclado.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

**Fora deste ticket:**

- **Onde as pessoas desistem:** o indicador da pergunta em que as avaliações param, que o ticket 30 da API também deixou para depois.
- **Respostas dadas sem rede no totem:** sem a fila offline (fase 3), o que não gravou e não foi junto na nota se perde se a pessoa desistir.

**Branch:** `feat/24-gravacao-de-cada-resposta`, criada a partir da `develop` atualizada. O PR volta para a `develop`.

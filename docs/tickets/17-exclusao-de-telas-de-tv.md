# 17 — Exclusão de telas de TV no painel

**Issue:** [#31](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/31). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** Em Telas de TV, cada tela ganha "Excluir", ao lado de "Desativar" e "Ativar de novo". Desativar pausa a tela, e o mesmo link volta a abrir quando ela é ativada; excluir tira a tela da lista de vez, e o link nunca mais abre. A rota é a `DELETE /tv-telas/:id` da API (ticket 26 de lá).

**Bloqueado por:** API 26 — Exclusão de telas de TV (GabrielPittaBr/fhdod-satisfacao-api#51), `done` na `develop` da API.

**Status:** done

**Critérios de aceite:**

- [x] "Excluir" em cada tela, ativa ou desativada, com a confirmação de `components/crud.tsx` (`Confirmacao`), como a de "Redefinir senha" em Usuários. A confirmação diz o nome da tela, que a exclusão não se desfaz e, se a tela estiver ativa, que a TV para de mostrar os números na hora. O botão de confirmar usa a cor de erro do `globals.css` (ferrugem), nunca vermelho.
  - O texto diz "na próxima atualização, em até 30 segundos", e não "na hora": a TV busca os números a cada 30 segundos. O porquê está no [registro](../registros/2026-12-03-03-exclusao-de-telas-de-tv.md), em "O que mudou em relação ao plano".
- [x] Depois de excluir, a lista recarrega e aparece o aviso "Tela excluída". O erro da API aparece com a mensagem dela.
- [x] Os textos que mandam desativar a tela quando o link se perde passam a explicar a diferença entre desativar e excluir: a janela do link, o passo a passo da TV na Ajuda e o "Como colocar na TV".
- [x] A mensagem da TV para um link que não abre passa a dizer que a tela pode ter sido desativada ou excluída.
- [x] Testes: o `api.ts` com a `DELETE` na API de mentira.
- [x] A tela funciona em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

**Branch:** `feat/17-exclusao-de-telas-de-tv`, criada a partir da `develop` atualizada. O PR volta para a `develop`.

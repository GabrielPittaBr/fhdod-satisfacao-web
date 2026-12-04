# 20 — Primeiro acesso sem digitar a senha provisória de novo

**Issue:** [#34](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/34). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** No primeiro acesso, quem entra com a senha provisória cai em "Crie a sua senha" (`/painel/senha`), e a tela pede a senha provisória de novo, embora a pessoa tenha acabado de digitá-la no login. Com a API aceitando a troca sem a senha atual nesse caso (ticket 29 de lá), a tela do primeiro acesso pede só a nova senha e a confirmação.

A troca pelo menu "Trocar senha", fora do primeiro acesso, continua pedindo a senha atual.

**Bloqueado por:** API 29 — Troca da senha provisória sem digitá-la de novo ([GabrielPittaBr/fhdod-satisfacao-api#54](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/54)).

**Status:** done

**Critérios de aceite:**

- [x] Com `trocarSenha: true`, `/painel/senha` mostra só "Nova senha" e "Repita a nova senha", e o envio vai sem `senhaAtual`. O `senhaSchema` ganha a versão do primeiro acesso.
- [x] A troca pelo menu, com `trocarSenha: false`, fica como está, com a senha atual.
- [x] O erro "A nova senha precisa ser diferente da provisória." da API aparece no campo "Nova senha" (`aplicarErroDaApi`).
- [x] Se a sessão aberta com a senha provisória acabar (a API a limita a 30 minutos), a pessoa volta ao login, como em qualquer sessão que acaba.
- [x] Os dois campos usam `autoComplete="new-password"`, para o gerenciador de senhas oferecer uma senha nova.
- [x] A Ajuda, na seção "Senha", conta que no primeiro acesso basta criar a senha nova.
- [x] Testes: o formulário do primeiro acesso não tem o campo da senha atual e envia o corpo sem ela; o da troca pelo menu continua com o campo.
  - O corpo do envio é conferido pelo schema, pelo `zodResolver` e pelo `api.ts`, e não clicando no formulário: os testes do front rodam no Node, sem navegador. O porquê está no [registro](../registros/2026-12-03-04-troca-da-senha-provisoria.md), em "Decisões e por quê" e "O que mudou em relação ao plano".
- [x] A tela funciona em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

**Branch:** `feat/20-troca-da-senha-provisoria`, criada a partir da `develop` atualizada. O PR volta para a `develop`.

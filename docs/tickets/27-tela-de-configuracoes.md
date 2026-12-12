# 27 — Tela de configurações, com os tempos do totem

**Issue:** [#71](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/71). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** A tela de configurações do painel, em `/painel/configuracoes`, só para o Super Admin. Ela começa com os dois tempos do totem, que o ticket 26 (#68) deixou para cá: quantos segundos o agradecimento fica na tela antes de a pesquisa recomeçar, e quantos segundos sem toque até o "Ainda está aí?". Hoje eles só mudam no banco.

As rotas são do ticket 34 da API (GabrielPittaBr/fhdod-satisfacao-api#76). Os limites de nota, o motivo e o tamanho dos textos entram na mesma tela pelo ticket 28 (#72), que precisa de vistoria antes.

**Bloqueado por:** API 34 — Configurações: tempos do totem pelo painel ([GabrielPittaBr/fhdod-satisfacao-api#76](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/76), PR #81 de lá), `done` na `develop` de lá.

**Status:** done

**Critérios de aceite:**

- [x] Item "Configurações" no grupo Administração do menu, com a `descricao` que a Ajuda mostra, e a rota `/painel/configuracoes`. Os dois pedem `configuracoes:gerenciar`: os outros perfis não veem o item nem abrem a página.
- [x] Seção "Totem", com dois campos numéricos em segundos. Cada um diz com palavras simples o que muda no aparelho e mostra a faixa permitida e o padrão. Valor, faixa e padrão vêm do `GET /configuracoes`, sem números fixos no front.
- [x] Um botão "Salvar" grava a seção, mandando só os campos que mudaram. Sem mudança, nada é enviado. Ao salvar, a tela confirma e passa a mostrar o que a API devolveu.
- [x] "Voltar ao padrão", em cada campo que está diferente dele, preenche o valor padrão. Só vale depois de salvar.
- [x] O formulário avisa antes do envio o valor fora da faixa, vazio ou quebrado. O 400 da API aparece no campo certo, e qualquer outra falha mostra a mensagem dela sem perder o que foi digitado.
- [x] A tela diz quando a mudança vale: cada totem busca os tempos ao recomeçar. A avaliação que já está na tela, ou a primeira de um totem que estava parado na abertura, ainda usa os antigos. Para valer na hora, é só recarregar a página no aparelho.
- [x] O registro de ações mostra a mudança como frase, com o antes e o depois em segundos (ação `edicao_de_configuracoes`, em `rotulos.ts` e na feature `auditoria`, com o filtro por ação).
- [x] A Ajuda, no tópico "O totem", diz ao Super Admin onde mudar os tempos e, aos outros perfis, que quem muda é ele.
- [x] Tipos da API regenerados (`pnpm api:tipos`). Testes do `api.ts`, da validação do formulário, do menu e da rota por perfil, e da frase no registro de ações.
- [x] Conferido num totem aberto (`/totem` e `/totem/:setor`): depois de salvar e de o aparelho recomeçar, a avaliação seguinte usa os dois tempos novos.
- [x] A página funciona em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado. O resultado de salvar é anunciado ao leitor de tela, e a tela passa pela revisão da skill `web-design-guidelines`.
- [x] `AGENTS.md`, README e plano do front atualizados. `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

**Fora deste ticket:**

- **Limites de nota, motivo e tamanho dos textos**: ticket 28 (#72).
- **Texto da pergunta de 0 a 10 e sugestões do comentário**: continuam em Perguntas.
- **Os 10 segundos do aviso "Ainda está aí?"** continuam fixos.
- **Fazer o totem parado na abertura buscar os tempos sozinho.**

**Branch:** `feat/27-tela-de-configuracoes`, criada a partir da `develop` atualizada. O PR volta para a `develop`.

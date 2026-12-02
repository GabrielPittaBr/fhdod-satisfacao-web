# 14 — Menu lateral em grupos, com categorias e turnos em páginas separadas

**Issue:** [#28](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/28). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência, e o 14 já tinha sido usado.

**O que construir:** Hoje o menu do painel tem oito itens em três blocos sem título, e dois itens juntam assuntos diferentes: "Setores e perguntas" e "Categorias e turnos". Quem procura os turnos precisa saber que eles moram junto com as categorias. Com o registro de ações e as escalas chegando, o menu vai crescer mais.

Este ticket organiza o menu em grupos com título e separa categorias de turnos, cada um com página própria. A separação de setores e perguntas vem no ticket 15, o registro de ações no ticket 16 e as escalas no ticket 23: cada um põe o seu item no grupo certo.

| Grupo | Itens |
| --- | --- |
| Resultados | Indicadores, Respostas, Pedidos de retorno |
| Pesquisa | Setores e perguntas (até o ticket 15), Categorias, Turnos |
| Administração | Usuários, Telas de TV (e depois Escalas e Registro de ações) |
| Sem título, no fim | Ajuda |

**Bloqueado por:** nenhum. É só no front, com o contrato atual da API.

**Fora deste ticket:** contadores no menu, como o número de pedidos de retorno novos: precisaria de dado novo da API.

**Status:** in-progress

**Critérios de aceite:**

- [ ] O `MENU` de `components/layout/menu.ts` passa a ter grupos com título, e o menu mostra o título de cada grupo no computador e no celular. Grupo sem nenhum item visível para a pessoa não aparece. Cada lista do `<nav>` é rotulada pelo título do grupo, para o leitor de tela.
- [ ] "Categorias" (`/painel/categorias`, ícone `Tags`, `categorias:gerenciar`) e "Turnos" (`/painel/turnos`, ícone `Clock`, `turnos:gerenciar`) viram páginas próprias, divididas a partir do `CadastrosPage` de hoje. Cada item tem a sua `descricao`, o texto que a Ajuda mostra.
- [ ] `/painel/cadastros` continua abrindo e leva para `/painel/categorias`, para não quebrar links salvos.
- [ ] O menu lateral rola sozinho quando não cabe na altura da tela (1366×768 com o texto em 130%), sem esconder a Ajuda.
- [ ] A Ajuda acompanha: "O menu do painel" mostra os itens por grupo, com os títulos, e os textos que citam "Categorias e turnos" ou o endereço antigo são atualizados.
- [ ] Testes: os grupos e itens de cada um dos quatro perfis (`menu.test.ts`), as duas rotas novas e o redirecionamento de `/painel/cadastros`.
- [ ] A tela funciona em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado, e passa pela revisão da skill `web-design-guidelines`.
- [ ] README e `AGENTS.md` citam os grupos e as rotas novas.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

# 15 — Perguntas com página própria, separada dos setores

**Issue:** [#29](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/29). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** Hoje as perguntas só se abrem por dentro de "Setores e perguntas": a pessoa acha o setor na lista e toca em "Perguntas" (`/painel/setores/:id/perguntas`). O Gestor de setor não cadastra setores, mas precisa passar por essa página para chegar às perguntas e ao QR Code dos seus setores (é o que diz o comentário no `rotas.tsx`). Este ticket separa os dois itens:

- **Setores** (`/painel/setores`, só `setores:gerenciar`): o cadastro, os links, os QR Codes e o link geral (`/avaliar`). É do Super Admin.
- **Perguntas** (`/painel/perguntas`, `perguntas:gerenciar`): a escolha do setor no topo e, abaixo, as perguntas dele, com a ordem, a prévia no celular e o "Links e QR Code" do setor. O Super Admin escolhe entre todos os setores; o Gestor, entre os seus.

| Grupo | Itens |
| --- | --- |
| Pesquisa | Setores, Perguntas, Categorias, Turnos |

**Bloqueado por:** 14 — Menu lateral em grupos, com categorias e turnos em páginas separadas. É só no front, com o contrato atual da API.

**Status:** in-progress

**Critérios de aceite:**

- [ ] No grupo "Pesquisa", "Setores e perguntas" dá lugar a "Setores" (ícone `Building2`, `setores:gerenciar`) e "Perguntas" (ícone `ListChecks`, `perguntas:gerenciar`), cada um com a `descricao` da Ajuda.
- [ ] `/painel/perguntas?setor=<id>`: o setor escolhido fica no endereço, para compartilhar e voltar. Sem `?setor=`, abre o primeiro setor da lista, na ordem do `GET /setores`. Com um setor só, a escolha nem aparece.
- [ ] Setor que a pessoa não pode ver mostra a mensagem de sem acesso, com o 403 da API. Gestor sem setor vê o aviso de que nenhum setor está ligado a ele e de que quem liga é o Super Admin, em Usuários.
- [ ] `/painel/setores/:id/perguntas` continua abrindo e leva a `/painel/perguntas?setor=:id`. Em Setores, o botão "Perguntas" de cada setor leva à página nova, com o setor já escolhido.
- [ ] O "Links e QR Code" do setor aparece também na página de perguntas, com o mesmo componente de `SetoresPage`, para o gestor imprimir o QR Code dos seus setores.
- [ ] A Ajuda acompanha: "Como a pesquisa chega ao paciente" e "O menu do painel" falam de Setores e de Perguntas separados.
- [ ] Testes: os itens de cada perfil (o Gestor vê Perguntas e não vê Setores), o redirecionamento do endereço antigo e o setor no endereço.
- [ ] A tela funciona em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado, e passa pela revisão da skill `web-design-guidelines`.
- [ ] README e `AGENTS.md` citam a rota nova.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

# 16 — Registro de ações no painel

**Issue:** [#30](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/30). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** A página "Registro de ações" (`/painel/auditoria`), para quem tem `auditoria:ver`, mostra o que a API devolve no `GET /auditoria`: quem fez, o quê, sobre o quê, o que mudou e quando. O Super Admin vê tudo. O Gestor de setor vê as ações das pessoas ligadas aos seus setores, e só as que não envolvem outro setor. Quem decide o que cada um vê é a API (ticket 23 de lá); o front só mostra.

**Bloqueado por:** API 23 — Auditoria: consulta do registro de ações e escopo por setor (GabrielPittaBr/fhdod-satisfacao-api#48), e 14 — Menu lateral em grupos, com categorias e turnos em páginas separadas.

**Status:** in-progress

**Critérios de aceite:**

- [ ] O menu ganha "Registro de ações" (ícone `History`, `auditoria:ver`) no grupo "Administração", com a `descricao` que a Ajuda mostra. `/painel/auditoria` abre com `ExigePermissao(['auditoria:ver'])`.
- [ ] Filtros: o período, "Quem fez" (pelo `GET /auditoria/pessoas`), a ação e o setor (os que a pessoa enxerga, pelo `GET /setores`). Os filtros ficam no endereço, como no dashboard e em Respostas.
- [ ] Cada ação aparece numa linha que se lê como frase: o dia e a hora (horário de Brasília), quem fez (nome e perfil), o que fez ("Editou a pergunta", "Exportou as respostas em Excel"), sobre o quê (o nome que a API manda) e os setores. "O que mudou" mostra cada campo com o antes e o depois, e a criação mostra o que foi criado.
- [ ] O IP aparece só quando a API o manda (para o Super Admin).
- [ ] Os nomes das ações e dos campos ficam em `src/lib/rotulos.ts`, tipados pelo enum do contrato: ação nova na API quebra o `pnpm typecheck` até ganhar nome.
- [ ] Paginação (20 por página), carregando, erro e lista vazia ("Nenhuma ação com esses filtros").
- [ ] A Ajuda ganha a seção "Registro de ações" (`auditoria:ver`): o que fica registrado, o que o Super Admin vê e o que o Gestor vê (as pessoas dos seus setores, sem o IP).
- [ ] Testes: o `api.ts` na API de mentira (os filtros na query string), o item do menu para o Super Admin e o Gestor e não para a Ouvidoria e o Visualizador, e um nome para cada ação do contrato.
- [ ] A tela funciona em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado, e passa pela revisão da skill `web-design-guidelines`.
- [ ] README e `AGENTS.md` citam a página.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

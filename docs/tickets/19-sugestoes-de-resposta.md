# 19 — Sugestões de resposta na pesquisa e no cadastro de perguntas

**Issue:** [#33](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/33). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** Frases prontas para o paciente não precisar escrever. Ele toca numa sugestão e a frase vai para a caixa de texto, onde dá para mudar antes de enviar. Assim a pessoa pode achar exatamente o que queria dizer.

- **No painel:** no formulário da pergunta de rostinhos, "Sugerir motivos para a nota ruim", desligado por padrão. Ligado, aparecem as frases prontas do catálogo do front para marcar e um campo para escrever outra, no máximo 5 no total. Na página de perguntas do setor, o bloco "Comentário no fim da pesquisa" escolhe, do mesmo jeito, as sugestões de cada tipo de comentário (elogio, reclamação, sugestão e outro).
- **Na pesquisa:** na etapa do motivo (ticket 18) e no comentário depois da nota de 0 a 10, as sugestões aparecem como botões acima da caixa de texto.

A API guarda só as frases escolhidas e as entrega na pesquisa (ticket 28 de lá).

**Bloqueado por:**

- API 28 — Sugestões de resposta no motivo e no comentário ([GabrielPittaBr/fhdod-satisfacao-api#53](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/53)), `done` na `develop` de lá.
- 15 — Perguntas com página própria, separada dos setores (#29), `done`.
- 18 — Motivo da nota ruim na pesquisa (#32), `done`.

**Status:** done

**Critérios de aceite:**

- [x] O catálogo fica em `src/features/perguntas/sugestoes.ts`: frases para o motivo e para cada tipo de comentário. São frases curtas, na voz do paciente e sem marcar gênero ("Esperei muito tempo", "Faltou informação", "A equipe foi muito atenciosa"), revisadas pelo time (o agente escreveu as frases; a revisão do time fica para o PR, no registro).
- [x] No formulário da pergunta: marcar e desmarcar as frases do catálogo, escrever uma própria (até 80 caracteres) e ver quantas faltam ("3 de 5"). Não passa de 5 nem repete frase. O erro da API vai para o campo (`aplicarErroDaApi`). Só a pergunta de rostinhos tem a opção.
- [x] O bloco "Comentário no fim da pesquisa", na página de perguntas do setor, edita as sugestões de cada tipo com as mesmas regras, pelo `PUT /setores/:setorId/sugestoes-do-comentario`.
- [x] A prévia de Perguntas mostra as sugestões na etapa do motivo.
- [x] Na pesquisa, tocar numa sugestão põe a frase na caixa de texto, no fim do que já estiver escrito, sem passar do limite de caracteres; tocar de novo numa frase que já está na caixa não a repete. A pessoa pode editar o texto antes de enviar.
- [x] No comentário, as sugestões mudam com o tipo escolhido. Na pesquisa geral com mais de um setor, mudam também com o setor de "Sobre qual setor?".
- [x] Sem sugestões cadastradas, a tela fica como hoje.
- [x] Os botões das sugestões têm no mínimo 48 px e texto de 18 px, quebram linha no celular sem rolagem horizontal e dizem ao leitor de tela que põem a frase na caixa.
- [x] Nada das sugestões vai para o navegador, e o totem apaga tudo ao reiniciar.
- [x] A Ajuda explica as sugestões na seção da pesquisa.
- [x] Testes: o formulário (o limite de 5 e a frase própria), a pesquisa (tocar põe a frase, não repete, muda com o tipo e com o setor) e o `api.ts`.
- [x] As telas funcionam em 360×740, em 1366×768 e no totem, sem rolagem horizontal, com toque, mouse e teclado, e passam pela revisão da skill `web-design-guidelines`.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

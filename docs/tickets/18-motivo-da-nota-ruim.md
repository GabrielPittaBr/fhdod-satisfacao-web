# 18 — Motivo da nota ruim na pesquisa

**Issue:** [#32](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/32). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** Na pesquisa (celular, totem e pesquisa geral), quando a pessoa toca "Muito ruim" ou "Ruim" numa pergunta de rostinhos, ela não vai direto para a próxima pergunta. Aparece "Quer contar o que não foi bom?", com uma caixa de texto. Escrever é opcional e pular é fácil. No painel, o motivo aparece no detalhe da resposta.

Vale só para as perguntas de 1 a 5: o NPS de 0 a 10 e os outros tipos de pergunta continuam como estão. Até qual nota a pesquisa pergunta o motivo vem da API (`motivo.ateNota`, ticket 27 de lá), e não de um número fixo no front.

**Bloqueado por:** API 27 — Motivo da nota ruim nas perguntas de 1 a 5 ([GabrielPittaBr/fhdod-satisfacao-api#52](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/52)), `done` na `develop` de lá.

**Status:** done

**Critérios de aceite:**

- [x] Pergunta de 1 a 5 com `motivo`: a nota até `motivo.ateNota` abre a etapa do motivo; a nota acima avança como hoje.
- [x] A etapa do motivo mostra a pergunta e o rostinho escolhido, para a pessoa ver o que marcou, a caixa de texto com o contador ("12 de 500 letras"), "Continuar", "Pular" à direita e "Voltar" à esquerda, como no resto da pesquisa. "Voltar" leva aos rostinhos, para trocar a nota.
- [x] "Pular", ou "Continuar" com a caixa vazia, mantém a nota e vai para a próxima pergunta, sem motivo.
- [x] Trocar a nota para uma acima do limite apaga o motivo daquela pergunta. Voltar a uma pergunta que tem motivo mostra o texto escrito.
- [x] O motivo vai no item do envio (`montarEnvio`), em `/s/:setor`, `/totem/:setor` e `/avaliar`.
- [x] O motivo vive no `useReducer` do fluxo, como o resto da pesquisa: nada vai para o navegador, e o totem apaga tudo ao reiniciar. O "Ainda está aí?" do totem vale também nesta etapa.
- [x] A barra de progresso não anda na etapa do motivo: ela não é uma pergunta nova.
- [x] Texto para o paciente sem termos internos ("nota baixa", "classificação"), botões de no mínimo 48 px e texto de pelo menos 18 px. Ao abrir a etapa, o foco vai para a pergunta do motivo, anunciada ao leitor de tela.
- [x] No painel, o detalhe da resposta (Respostas) mostra o motivo abaixo da nota da pergunta. Na prévia de Perguntas, tocar 1 ou 2 mostra a etapa do motivo.
- [x] A Ajuda, na seção da pesquisa, conta que a nota 1 ou 2 abre a pergunta do motivo.
- [x] Testes: `fluxo.test.ts` e `fluxo-geral.test.ts` (abre até o limite e não abre acima dele, pular, trocar a nota apaga o motivo, o motivo vai no envio) e o `api.ts` com o motivo no corpo.
- [x] A pesquisa funciona em 360×740, em 1366×768 e no totem, sem rolagem horizontal, com toque, mouse e teclado, e passa pela revisão da skill `web-design-guidelines` (a skill não estava disponível: revisão à mão, no registro).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

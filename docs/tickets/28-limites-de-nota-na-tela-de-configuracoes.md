# 28 — Limites de nota, motivo e tamanho dos textos na tela de configurações

**Issue:** [#72](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/72). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** A tela de configurações (ticket 27, #71) ganha o que mexe nas avaliações: os limites de nota baixa e baixíssima, até qual nota de 1 a 5 a pesquisa pergunta o motivo e o tamanho máximo dos textos.

Três lugares do painel repetem esses números no código e passariam a mostrar informação errada depois de uma mudança:

- a ajuda dos indicadores (`src/features/dashboard/ajuda.ts`), que diz "6 ou menos", "3 ou menos" e "2 ou menos" a todos os perfis;
- a Ajuda da pesquisa (`AjudaPage.tsx`), que diz que a nota 1 ou 2 abre a pergunta do motivo;
- a prévia de Perguntas (`PerguntasPage.tsx`), que usa 500 caracteres fixos.

**Mudar estas configurações não é recomendado.** A tela mostra o aviso em destaque, antes de qualquer campo: só mude quem tem certeza do que está fazendo. Os textos são simples, sem nenhum termo técnico.

**Vistoria** (11/12/2026, a da API 35, GabrielPittaBr/fhdod-satisfacao-api#77)

- [x] A vistoria da API 35 terminou, e os critérios abaixo foram ajustados ao que ela decidiu: as faixas da tabela de lá, a baixíssima sempre abaixo da baixa e o aviso em destaque.
- [x] Alguém do time leu e aprovou os textos que explicam os efeitos da mudança (o quarto critério), porque é por eles que o Super Admin decide.

**Bloqueado por:**

- A vistoria acima.
- 27 — Tela de configurações, com os tempos do totem (#71), `done`.
- API 35 — Limites de nota, motivo e tamanho dos textos pelo painel ([GabrielPittaBr/fhdod-satisfacao-api#77](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/77), PR #82 de lá), `done` na `develop` de lá.

**Status:** done

**Critérios de aceite:**

- [x] Seção "Notas", com os limites da nota de 0 a 10 e da de 1 a 5 (baixa e baixíssima) e até qual nota perguntar o motivo. Seção "Textos", com o tamanho máximo. Faixas e padrões vêm da API, com o "Salvar" e o "Voltar ao padrão" do ticket 27.
- [x] A seção "Notas" mostra o resultado em palavras enquanto a pessoa muda os números, como "De 0 a 2, baixíssima; de 3 a 6, baixa; de 7 a 10, normal". Nas notas de 1 a 5, com os nomes dos rostinhos.
- [x] O formulário avisa quando a baixíssima não é menor que a baixa. O 400 da API aparece no campo certo.
- [x] Salvar um limite de nota pede confirmação, dizendo o que muda de um valor para o outro e os efeitos: vale para as avaliações que começarem daqui em diante; as que já existem não mudam; o número de notas baixas de antes e de depois não é comparável; e, no totem, o telefone é oferecido só na avaliação baixa.
- [x] A ajuda dos indicadores mostra os limites que valem agora, lidos da API (`GET /configuracoes/limites-de-nota`), para todos os perfis que veem o dashboard, e diz que as avaliações antigas seguem os limites da época. Enquanto eles carregam, ou se a busca falhar, o texto explica a regra sem números. O `ajuda.test.ts` deixa de conferir números fixos.
- [x] A Ajuda da pesquisa e a prévia de Perguntas usam até qual nota perguntar o motivo e o tamanho do texto que a API informa.
- [x] O front continua sem classificar nota nenhuma: os textos acima descrevem os limites, e a classificação de cada avaliação vem da API.
- [x] O registro de ações mostra cada mudança como frase, com o antes e o depois.
- [x] Tipos da API regenerados (`pnpm api:tipos`; o contrato do ticket 35 já estava no `schema.d.ts`, e a geração não mudou nada). Testes das frases das faixas, inclusive nas pontas, da validação entre baixa e baixíssima, da ajuda com limites diferentes do padrão e sem resposta da API, e da frase no registro de ações.
- [x] A página funciona em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado, e passa pela revisão da skill `web-design-guidelines`.
- [x] `AGENTS.md`, README e plano do front atualizados. `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

**Fora deste ticket:**

- **Mostrar no gráfico de evolução o dia em que os limites mudaram.**
- **Promotores, neutros e detratores**: as faixas do NPS são do método e continuam fixas na ajuda e no dashboard.

**Branch:** `feat/28-limites-de-nota-na-tela-de-configuracoes`, criada a partir da `develop` atualizada. O PR volta para a `develop`.

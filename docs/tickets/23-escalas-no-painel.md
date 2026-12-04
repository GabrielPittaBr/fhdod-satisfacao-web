# 23 — Escalas no painel: importar a planilha e ver quem estava no plantão

**Issue:** [#37](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/37). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** A página "Escalas" (`/painel/escalas`), para quem tem `escalas:gerenciar` (o Super Admin e o Gestor, nos seus setores), importa a planilha de escala de cada setor e mês. Com a escala no sistema, o detalhe de cada resposta mostra quem estava no plantão no dia e no turno do atendimento. É a tela da importação da API (ticket 25 de lá), com o formato combinado com o hospital no ticket 24 de lá.

A avaliação fica ligada à equipe do plantão, nunca a um profissional sozinho: a pesquisa é anônima e não pergunta quem atendeu.

**Fora deste ticket:**

- **Notas por plantão e equipe no dashboard:** vem depois do `GET /dashboard/equipes` na API.

**Bloqueado por:** API 25 — Importação das escalas e quem estava no plantão ([GabrielPittaBr/fhdod-satisfacao-api#50](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/50)), `done` na `develop` de lá; e o ticket 14 daqui, Menu lateral em grupos ([#28](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/28)), `done`.

**Status:** in-progress

**Critérios de aceite:**

- [ ] O menu ganha "Escalas" (ícone `CalendarDays`, `escalas:gerenciar`) no grupo "Administração", com a `descricao` da Ajuda.
- [ ] Importar: escolher o setor (os que a pessoa enxerga) e o mês, enviar o `.xlsx` e ver a prévia: os plantões por dia e turno, os profissionais novos e os problemas de cada linha. Com problemas, a confirmação fica bloqueada e a lista diz o que corrigir. Sem problemas, "Confirmar" grava a escala.
- [ ] O modelo da planilha se baixa na própria página (`GET /escalas/modelo.xlsx`).
- [ ] A lista das escalas importadas, por setor e mês, mostra a versão, quem importou e quando.
- [ ] O envio do arquivo passa pelo `api.ts` das escalas, como os downloads passam pelo `pedirArquivoComToken`.
- [ ] No detalhe da resposta (Respostas), "Quem estava no plantão" mostra a equipe do turno, quando há escala, ou "Sem escala importada para este dia".
- [ ] A Ajuda ganha a seção "Escalas" (`escalas:gerenciar`): como importar, o modelo da planilha e que a avaliação é ligada à equipe do plantão, não a um profissional.
- [ ] Testes: o `api.ts` (o envio do arquivo e a confirmação na API de mentira) e o item do menu para o Super Admin e o Gestor.
- [ ] A tela funciona em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado, e passa pela revisão da skill `web-design-guidelines`.
- [ ] README e `AGENTS.md` citam a página.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

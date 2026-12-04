# TV Wall com os últimos 30 dias

03/12/2026 · Agente (Claude Code)

> Correção sem ticket. Em dezembro, a TV mostrava "Ainda não há respostas neste mês" na visão geral e no NPS por setor, e só os destaques tinham números. A API contava o mês corrente, que no começo de cada mês ainda não tem respostas. Agora o resumo, o NPS por setor e os destaques usam os últimos 30 dias (GabrielPittaBr/fhdod-satisfacao-api#64), e a TV diz isso na tela.

## O que foi feito

- **Textos da TV** (`TvPage.tsx` e `visoes.ts`): o título "Visão geral do mês" virou "Visão geral". O subtítulo da visão geral e o do NPS por setor trocaram o nome do mês ("Dezembro de 2026") por "Últimos 30 dias", como o dos destaques já dizia. "NPS deste mês" virou "NPS dos últimos 30 dias", e o aviso sem respostas, "Ainda não há respostas nos últimos 30 dias.". O `mesDosNumeros` saiu, e com ele o `date-fns` da página.
- **Tipos:** o `schema.d.ts` com as descrições novas do `IndicadoresTv`. Os campos não mudaram.
- **Testes:** os títulos das visões em `visoes.test.ts`.
- **Documentação:** o plano do front (seção da TV) e o README.

## Como foi verificado

- A API da branch nova e o front desta branch rodando na máquina, com o banco de desenvolvimento (a última resposta é de 26/11), e o link da tela que estava vazia aberto em 1920 × 1080: a visão geral com o NPS +57 em 171 respostas, o NPS por setor com os cinco setores e os destaques, nas três visões da rotação, sem erros no console. O layout da visão geral não mudou: a coluna da esquerda continua com a largura de "Índice de recomendação, de −100 a +100".
- `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build`.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| "Últimos 30 dias" no subtítulo das três visões | A TV diz de que período são os números, e agora os três blocos usam o mesmo |
| O título da visão geral perdeu o "do mês" | O subtítulo logo abaixo já diz o período; "Visão geral dos últimos 30 dias" ficaria longo para o cabeçalho |
| Só as descrições do `IndicadoresTv` no `schema.d.ts` | A `develop` da API já tem o contrato das escalas, que o front ainda não usa. O `pnpm api:tipos` contra o `openapi.json` da branch da API traria esse contrato junto; o arquivo leva só a diferença que o gerador produz entre a API antes e depois desta correção |

## Ferramentas e skills usadas

- Claude Code, com o navegador do app para reproduzir a TV vazia e conferir as três visões.

## O que mudou em relação ao plano

- O plano do front dizia "NPS e total do mês" na visão geral. Agora diz os últimos 30 dias, com o motivo.

## Pendências e dúvidas

- A imagem `docs/imagens/tv.png` do README ainda mostra "Visão geral do mês" e "Dezembro de 2026". Vale trocá-la na próxima atualização das imagens.

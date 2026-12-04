# Perguntas gerais e sugestões do comentário para todos os setores

04/12/2026 · Agente (Claude Code)

> Pedido direto, sem ticket. Não havia como criar uma pergunta que valesse para todos os setores, e as sugestões do comentário (depois da nota de 0 a 10) eram escolhidas em cada setor, embora a nota seja a mesma pergunta em todos. A API mudou junto (GabrielPittaBr/fhdod-satisfacao-api, branch `feat/perguntas-gerais`): os dois PRs entram juntos.

## O que foi feito

- **Seção Perguntas** (`src/features/perguntas/pages/PerguntasPage.tsx`): a escolha do setor ganhou, em primeiro, "Todos os setores (perguntas gerais)", no endereço `/painel/perguntas?setor=gerais`. Lá ficam as perguntas gerais, com a mesma lista, ordem, prévia e formulário das do setor, e o botão "Nova pergunta geral". A escolha aparece sempre, mesmo para quem tem um setor só.
- **No setor:** embaixo da lista, "Depois destas, a pesquisa mostra a pergunta geral…", com o link para as gerais. O aviso de pesquisa longa (mais de 8) passou a contar as gerais ativas.
- **Quem muda:** as gerais e as sugestões do comentário só mudam por quem cuida de todos os setores (`sessao.todosSetores`, o Super Admin). O Gestor vê as gerais sem arrastar, setas, edição nem "Desativar", com uma faixa que explica, e vê as sugestões do comentário sem o "Editar". A API também recusa (403).
- **Comentário no fim da pesquisa** (`components/ComentarioNoFim.tsx`): um só para todos os setores, pelo `GET` e `PUT /sugestoes-do-comentario`; continua embaixo das perguntas, em todos os setores e nas gerais.
- **API** (`src/features/perguntas/api.ts`): `listarPerguntas`, `criarPergunta` e `salvarOrdem` recebem o setor ou `null` (as gerais, em `/perguntas-gerais`); as sugestões do comentário não têm mais setor. Os tipos foram gerados de novo (`pnpm api:tipos`).
- **Textos:** a Ajuda (as frases prontas e as perguntas gerais) e o nome da ação no registro ("Mudou as sugestões do comentário").
- **Testes:** `api.test.ts` (as gerais e as sugestões novas) e `setor.test.ts` (o `?setor=gerais`).
- **`AGENTS.md`:** a escolha do setor, que agora aparece sempre, e as sugestões do comentário, as mesmas em todos os setores.

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (45 arquivos) e `pnpm build` passaram.
- No painel de navegador do Claude Code, com a API da branch e o banco de desenvolvimento:
  - **Super Admin, 800 px (a largura do painel):** "Todos os setores (perguntas gerais)" abre a lista vazia; "Nova pergunta geral" criou "O hospital estava limpo e organizado?", que foi para a lista e para a prévia. No comentário, marcar duas frases do elogio e salvar mudou o elogio em todos os setores: o `GET /publico/pesquisa` trouxe as duas frases e a pergunta geral no fim de cada setor.
  - **360×740:** no Pronto Atendimento, a frase "Depois destas, a pesquisa mostra a pergunta geral, que vale para todos os setores" com o link; nas gerais e no setor, a página não rola na horizontal (`scrollWidth` de 360).
  - **Gestor (360×740):** nas gerais, a faixa e a lista sem botões, sem "Nova pergunta geral"; no comentário, as mesmas frases, sem "Editar".
- Os dados de teste foram apagados do banco depois.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| As gerais dentro da seção Perguntas, como mais uma escolha do seletor | Foi o pedido: tudo na seção de perguntas, sem página separada. A lista, a ordem e a prévia são as mesmas, então o mesmo componente serve |
| `null` como o setor das gerais, no front e na API | É o que a API devolve (`setorId: null`), e o endereço usa `gerais`, legível no link |
| O Gestor vê as gerais, só para leitura | A pesquisa dos setores dele mostra essas perguntas; ele precisa saber quais são, mas mudá-las mexeria em setores que não são dele |
| O comentário continua embaixo das perguntas de cada setor | É onde quem cuidava das frases já as procurava; o texto do bloco diz que valem para todos os setores |

## Ferramentas e skills usadas

- Claude Code, lendo o `AGENTS.md`, a página das perguntas e o `ComentarioNoFim`.
- O painel de navegador do Claude Code, com a API da branch na porta 3333 e o front na 5173.

## O que mudou em relação ao plano

- O plano do front tinha a escolha do setor só com os setores. Ela ganhou "Todos os setores (perguntas gerais)", e o bloco do comentário deixou de ser de cada setor.

## Pendências e dúvidas

- Na pesquisa geral (`/avaliar`), quem escolhe vários setores responde a pergunta geral uma vez em cada setor, porque cada setor tem a própria avaliação. Se o hospital preferir uma vez só, a pesquisa pode perguntar no primeiro setor e repetir a resposta nos outros.

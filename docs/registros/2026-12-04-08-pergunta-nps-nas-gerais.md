# A nota de 0 a 10 nas perguntas gerais

04/12/2026 · Agente (Claude Code)

> Mudança sem ticket, pedida direto pelo time. Em "Todos os setores (perguntas gerais)", a lista vazia dizia que não havia nenhuma pergunta geral. Mas a nota de 0 a 10 vale para todos os setores: agora ela aparece ali, no fim da lista, editável pelo Super Admin e bloqueada para os outros. Depende do PR da API com `GET` e `PUT /pergunta-nps`.

## O que foi feito

- **`PerguntaNps`** (`features/perguntas/components/`): a linha da nota de 0 a 10, no fim das perguntas gerais, com o número dela na lista e "Nota de 0 a 10, sempre a última e obrigatória". O Super Admin tem o lápis, que abre o formulário do texto; os outros veem "Bloqueada: só o Super Admin muda", com o cadeado.
- **`PerguntasPage.tsx`:** nas gerais, a lista vazia não mostra mais "Ainda não há perguntas gerais", e sim a nota de 0 a 10. A dica de arrastar só aparece com mais de uma pergunta.
- **`api.ts`:** `buscarPerguntaNps` e `salvarPerguntaNps`, com testes; tipos gerados de novo (`pnpm api:tipos`) e o nome da ação `edicao_da_pergunta_nps` em `rotulos.ts`.
- `AGENTS.md`.

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passaram.
- No painel de navegador, com a API do PR rodando: como Gestor, a nota aparece em "Todos os setores" com o cadeado e sem o lápis; como Super Admin, o lápis abre o formulário, o texto novo aparece na lista e no `npsTexto` da pesquisa de um setor, e voltou ao padrão depois. Em 360×740, sem rolagem horizontal.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| A nota no fim da lista das gerais, sem setas nem "Desativar" | Ela é a última pergunta de todos os setores e a única obrigatória: não muda de lugar nem sai da pesquisa |
| Bloqueada, com o cadeado e o texto, para quem não cuida de todos os setores | O pedido foi mostrar que ela existe e que só o Super Admin a muda, como as gerais e o comentário no fim |

## Ferramentas e skills usadas

- Claude Code e o painel de navegador dele, com a API do PR na porta 3334.

## O que mudou em relação ao plano

- As perguntas gerais mostram também a nota de 0 a 10, e o texto dela passa a mudar pelo painel.

## Pendências e dúvidas

- Nenhuma.

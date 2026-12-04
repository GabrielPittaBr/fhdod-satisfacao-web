# Motivo da nota ruim na pesquisa

03/12/2026 · Agente (Claude Code)

> Ticket [18](../tickets/18-motivo-da-nota-ruim.md), issue [#32](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/32). Depende do ticket 27 da API ([GabrielPittaBr/fhdod-satisfacao-api#52](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/52)), `done` na `develop` de lá: cada pergunta de 1 a 5 da pesquisa diz até qual nota perguntar o motivo (`motivo.ateNota`), e o item do envio aceita o `motivo`.
>
> Quem toca "Muito ruim" ou "Ruim" numa pergunta de rostinhos agora vê "Quer contar o que não foi bom?", com a pergunta e o rostinho que marcou e uma caixa de texto. Escrever é opcional. O que a pessoa escreve vai com a nota da pergunta e aparece no detalhe da resposta, no painel.

## O que foi feito

- **Fluxo da pesquisa** (`features/pesquisa/fluxo.ts`): a etapa nova `motivo`, na mesma pergunta (o `indice` não muda).
  - O estado guarda `limitesDoMotivo`, o limite de cada pergunta, montado do `motivo.ateNota` que a API manda (`limitesDoMotivo(perguntas)`).
  - `RESPONDER` com a nota até o limite abre a etapa; acima dele, avança como antes e tira o motivo que a pergunta tinha. Outra nota baixa na mesma pergunta mantém o texto.
  - Ações novas: `ESCREVER_MOTIVO`, a cada letra, e `CONTINUAR`. Na etapa do motivo, `PULAR` segue sem motivo e `VOLTAR` leva aos rostinhos. Da pergunta seguinte, `VOLTAR` passa de novo pela etapa do motivo, com o texto escrito.
  - O envio (`montarEnvio`, pelo `itensDoEnvio`) leva o motivo no item, sem os espaços das pontas; vazio, ele não vai. O reinício do totem apaga o motivo e mantém os limites.
- **Pesquisa geral** (`fluxo-geral.ts`): os limites das perguntas de todos os setores entram no estado inicial e passam pelo reinício. O motivo vai no item do setor da pergunta, e o `setorDaPergunta` vale também na etapa do motivo, para o selo do setor aparecer nela.
- **Hooks** (`useFluxoPesquisa` e `useFluxoPesquisaGeral`): `perguntaDoMotivo`, `escreverMotivo` e `continuar`, os mesmos nos dois.
- **Tela** (`components/EtapaMotivo.tsx`, usada pelo `Etapas.tsx`):
  - o título "Quer contar o que não foi bom?", que recebe o foco;
  - "Escrever é opcional.";
  - um cartão com o rostinho, a pergunta e "Você marcou: Ruim", na cor do nível;
  - a caixa "Conte com suas palavras", com o contador ("12 de 500 letras");
  - "Continuar", com "Voltar" à esquerda e "Pular" à direita no rodapé.
- **Prévia de Perguntas:** a pergunta de rostinhos mostra a etapa do motivo ao tocar uma nota até o limite; "Continuar" volta à pergunta. O limite vem do `buscarLimiteDoMotivo` (`features/perguntas/api.ts`), que lê a pesquisa geral (`GET /publico/pesquisa`).
- **Respostas:** o detalhe mostra "O que não foi bom" e o texto abaixo da nota da pergunta, numa caixa como a do comentário.
- **Ajuda:** a seção da pesquisa conta que a nota 1 ou 2 abre a pergunta do motivo, que dá para pular, e onde o texto aparece.
- **Testes:** 14 novos.
  - `fluxo.test.ts` (10): o limite vem da API; abre até o limite e não acima; sem limite não abre; o motivo vai no envio; pular e continuar vazio; voltar e trocar a nota; voltar passa pela etapa; a barra parada; escrever fora da etapa; o reinício.
  - `fluxo-geral.test.ts` (2): o motivo no setor certo, com o selo; o reinício mantém os limites.
  - `perguntas/api.test.ts` (2): o limite vem da pesquisa geral, sem a sessão do painel; e o caso sem pergunta de 1 a 5.
  - Os dois testes de envio de `pesquisa/api.test.ts` passaram a levar o motivo no corpo.
- **`AGENTS.md`:** a regra da etapa do motivo, em "As decisões de interface".

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| O limite de cada pergunta no estado do fluxo, e não um número no front | O ticket e a regra "o front nunca recalcula classificação": até qual nota perguntar é da API (configuração `escala_motivo_ate_nota`). No estado, o redutor decide sozinho, e os testes não precisam da tela |
| A etapa do motivo na mesma pergunta, sem andar o `indice` | A barra de progresso não anda (critério do ticket) e "Voltar" volta aos rostinhos da mesma pergunta sem conta a mais |
| O texto vai para o redutor a cada letra, e não só no "Continuar" | Quem volta aos rostinhos para conferir a nota e toca outra nota baixa encontra o que escreveu. Continua só na memória, e o reinício do totem apaga |
| "Voltar" da pergunta seguinte passa pela etapa do motivo | Refaz o caminho que a pessoa fez, como o resto da pesquisa, e cumpre "voltar a uma pergunta que tem motivo mostra o texto escrito" |
| Outra nota baixa mantém o texto; uma acima do limite o apaga | O critério do ticket. Trocar "Ruim" por "Muito ruim" não muda o que aconteceu; trocar por "Bom" tira o motivo, que a API recusaria nessa nota |
| Os espaços das pontas saem, e o motivo vazio não vai | A API recusa o motivo vazio. "Continuar" com a caixa vazia é o mesmo que pular, como pede o ticket |
| O cartão "Você marcou: Ruim", com o rostinho e a pergunta, abaixo do título | A pessoa vê o que marcou antes de escrever (critério do ticket). O foco vai para o título, e o leitor de tela lê o cartão logo depois. Na pesquisa geral, o nome do setor vai no cartão só para o leitor de tela, como na pergunta |
| A caixa do motivo com 3 linhas, e a do comentário continua com 4 | O motivo costuma ser curto. No totem deitado, com a letra maior do totem, a linha a menos sobe o "Continuar" para perto da borda da tela |
| A prévia lê o limite da pesquisa geral (`GET /publico/pesquisa`) | O painel não recebe a configuração: o limite só vem nas perguntas da pesquisa. Na pesquisa geral estão as de todos os setores abertos, inclusive quando o setor da página está desativado. A consulta fica 5 minutos no cache. Sem nenhuma pergunta de 1 a 5 aberta, a prévia não mostra a etapa |
| Na prévia, "Continuar" volta à pergunta | A prévia não envia nada; serve para ver as duas telas |
| No detalhe, "O que não foi bom" numa caixa abaixo da nota | Quem lê a avaliação vê o motivo junto da nota que ele explica, com o mesmo destaque do comentário |
| Os tipos não foram gerados de novo | O `schema.d.ts` da `develop` já tem o motivo. O `openapi.json` da `develop` da API tem também o contrato das sugestões de resposta, que é do ticket 19 daqui (#33) e mudaria o `rotulos.ts` |

## Ferramentas e skills usadas

- Claude Code, lendo a issue, o ticket 27 da API, o `AGENTS.md`, o fluxo da pesquisa, a prévia de Perguntas e o detalhe de Respostas.
- O painel do navegador do Claude Code, com a API local (`pnpm dev` de lá) e o banco de desenvolvimento com os dados de demonstração.
- A skill `web-design-guidelines` não estava disponível nesta sessão. A revisão foi feita à mão, com as regras do `AGENTS.md`: foco no título a cada tela, rótulo e contador ligados à caixa (`aria-describedby`), botões de 48 e 56 px, texto de 18 px ou mais, cores do `globals.css` e da escala, nenhuma animação nova e nada que dependa do mouse.

## Como foi verificado

- **Testes:** 278 em 37 arquivos, todos passando.
- **No navegador**, com a API e o banco de desenvolvimento:
  - **360×740, `/s/pronto-atendimento`:** "Ruim" abre a etapa, com o foco no título, sem rolagem para o lado. Escrever, "Continuar", "Voltar" (o texto volta) e o Tab, que leva do título à caixa. O envio deu 201, e o banco gravou o motivo no item da pergunta.
  - **`/avaliar`, com o Laboratório e o Pronto Atendimento:** a etapa aparece com o selo do setor. O motivo foi gravado só na avaliação do Laboratório.
  - **Totem:** em pé (1080×1920), a etapa cabe sem rolagem. Deitado (1280×800), ela rola na vertical, como a do comentário.
  - **1366×768, painel:** o detalhe da resposta com "O que não foi bom"; na prévia de Perguntas, a nota 1 abre a etapa e a 3 não; a Ajuda.
- **"Ainda está aí?" do totem:** o aviso vale em toda etapa entre a abertura e o agradecimento (`emAndamento`, no `TotemPage`), e a do motivo está entre elas. O tempo do totem não foi esperado no navegador. O reinício apaga o motivo (teste do redutor).
- `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passaram.

## O que mudou em relação ao plano

- **Prévia de Perguntas:** o ticket diz "tocar 1 ou 2". A prévia usa o limite que a API manda na pesquisa, que no padrão é 2, e não um número fixo; o limite vem da pesquisa geral (ver as decisões).
- **Revisão:** a skill `web-design-guidelines` não estava disponível; a revisão foi à mão (acima).

## Pendências e dúvidas

- **O limite nas perguntas do painel:** se a API mandar o `motivo` também no `GET /setores/:setorId/perguntas`, a prévia deixa de depender da pesquisa geral. É um campo novo, a combinar com a API.
- **Totem deitado (1280×800):** com a letra maior do totem, o "Continuar" das etapas do motivo e do comentário fica na borda da tela, e a tela rola. Vale um ajuste de altura para o totem deitado, num ticket à parte.
- **Banco de desenvolvimento:** os testes no navegador gravaram quatro avaliações inventadas. O `pnpm db:demo` da API as substitui.

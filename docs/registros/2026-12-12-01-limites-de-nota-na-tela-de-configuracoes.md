# Limites de nota, motivo e tamanho dos textos na tela de configurações

12/12/2026 · Agente (Claude Code)

> Ticket [28](../tickets/28-limites-de-nota-na-tela-de-configuracoes.md), issue [#72](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/72). Depende do ticket 35 da API ([GabrielPittaBr/fhdod-satisfacao-api#77](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/77), PR #82 de lá), `done` na `develop` de lá.
>
> O Super Admin passa a mudar pelo painel o que mexe nas avaliações: quais notas contam como baixas e baixíssimas, até qual nota de 1 a 5 a pesquisa pergunta o que não foi bom e quanto o paciente pode escrever. A tela avisa em destaque que só deve mexer nisso quem tem certeza do que está fazendo.

## O que foi feito

- **Seção "Notas"** (`features/configuracoes/components/FormularioDasNotas.tsx`): a nota baixa e a baixíssima da nota de 0 a 10 e das notas de 1 a 5, e até qual nota perguntar o motivo. Cada nota se escolhe numa lista com a faixa que a API aceita ("até 6", "até 3 (Regular)"), com o padrão na dica e o "Voltar ao padrão" quando está diferente dele.
- **"Como fica"**, embaixo de cada escala, diz as faixas em palavras enquanto a pessoa escolhe: "De 0 a 2, baixíssima; de 3 a 6, baixa; de 7 a 10, normal." Nas notas de 1 a 5, com os nomes dos rostinhos. Embaixo do motivo: "As notas 1 (Muito ruim) e 2 (Ruim) abrem a pergunta...". As frases ficam em `src/lib/limites.ts`.
- **Ordem entre baixa e baixíssima:** o aviso aparece na hora, na baixíssima, com o limite da baixa. O 400 da API cai no campo que ela indica, e o foco vai para ele.
- **Confirmação** ao salvar um limite: o que muda ("Nota baixa de 0 a 10: era até 6; passa a ser até 5.") e o que acontece depois (vale para as avaliações que começarem depois de salvar; as que já existem não mudam; os números de antes e de depois deixam de ser comparáveis; no totem, o telefone só é pedido na avaliação baixa; voltar ao número antigo não desfaz o meio-tempo). A `Confirmacao` de `components/crud.tsx` aceita conteúdo além da frase, e fica mais larga e rola por dentro quando ele não cabe.
- **Seção "Textos"** (`FormularioDosTextos.tsx`): o tamanho máximo do que o paciente escreve, em letras.
- **Aviso em destaque** no topo das duas seções, antes de qualquer campo: "Só mude se tiver certeza do que está fazendo", com uma frase simples sobre o que o número muda.
- **As três seções vêm de uma leitura só**: se ela falhar, a página mostra um aviso só, e não três.
- **Ajuda dos indicadores** (`features/dashboard/ajuda.ts` e o `useAjudaDosIndicadores`): o "?" das notas baixas, o guia "Como ler os indicadores" e a Ajuda do painel mostram os limites de agora, do `GET /configuracoes/limites-de-nota`, e dizem que as avaliações antigas seguem os limites da época. Enquanto carregam, ou se a busca falha, explicam a regra sem números.
- **Ajuda da pesquisa e prévia de Perguntas:** até qual nota perguntar o motivo e o tamanho dos textos vêm da pesquisa geral (`buscarLimitesDaPesquisa`), no lugar do "1 ou 2" e do 500 fixos.
- **Registro de ações:** "Nota baixa de 0 a 10: antes até 6, depois até 5", "Pergunta do que não foi bom: antes até 2 (Ruim), depois até 3 (Regular)" e "Tamanho máximo dos textos: antes 500 letras, depois 800 letras".
- **Peças comuns** das seções (`partes.tsx`): o aviso, o "Voltar ao padrão", o "Quando a mudança vale" e o "Salvar". A seção do totem passou a usá-las, sem mudar nada na tela dela.
- **Docs:** `AGENTS.md`, README e plano do front.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| O aviso "Só mude se tiver certeza do que está fazendo" abre cada seção, antes dos campos, no âmbar dos avisos | O time pediu o aviso na vistoria da API 35, e o pedido do ticket o repete. Antes dos campos, quem chega à seção lê o aviso primeiro. O âmbar é a cor dos avisos do painel (registro de 11/11); o vermelho fica só no logo |
| Os textos falam de "nota baixa", "rostinhos" e "letras", sem "NPS", "classificação" nem "caracteres" | O pedido foi de configurações simples, sem explicar conceito técnico. "Letras" é a palavra do contador que o paciente vê na pesquisa |
| As notas se escolhem numa lista, e não num campo de número | Com a faixa da API como opções, não dá para digitar um número quebrado nem fora dela, e cada opção já traz o nome do rostinho. No celular, a lista nativa é mais fácil de tocar que o teclado numérico. O tamanho dos textos continua num campo de número, porque a faixa tem 800 valores |
| O "Como fica" descreve as faixas, e nada no front classifica uma avaliação | A regra do `AGENTS.md` continua: a classificação vem da API. A frase só repete em palavras os números escolhidos, como o critério do ticket pede |
| O aviso da ordem vai sempre na baixíssima e aparece na hora, sem esperar o "Salvar" | Numa lista, a escolha errada se corrige com um toque; esperar o envio faria a pessoa voltar. A baixíssima é o campo que depende da outra, como na API, que também avisa nela quando os dois vêm juntos |
| Só os quatro limites pedem confirmação; o motivo e o tamanho dos textos, não | O critério pede a confirmação para os limites de nota, que mudam a contagem das notas baixas. O motivo não muda a classificação, e o tamanho dos textos não mexe nos números do painel. Os dois ficam com o aviso da seção |
| A confirmação lista o antes e o depois de cada número e os cinco efeitos | São os efeitos que a vistoria da API 35 pediu, mais o de voltar ao número antigo, que está no contrato. Em lista, eles se leem um a um no celular |
| Depois de uma recusa da API, o foco vai para o campo recusado, e não de volta ao "Salvar" | A confirmação devolve o foco a quem a abriu, e a resposta da API às vezes chega antes de a janela terminar de fechar. Sem isso, quem usa o teclado ou leitor de tela não chegaria ao aviso |
| As três seções saem de uma leitura só | Com uma leitura por seção, uma falha de rede mostrava três avisos iguais com três "Tentar de novo" |
| A ajuda dos indicadores lê os limites do `GET /configuracoes/limites-de-nota`, e a Ajuda da pesquisa e a prévia, da pesquisa geral | O primeiro é a rota que a API criou para os quatro perfis do dashboard. O motivo e o tamanho dos textos não estão nela, e o Gestor não lê o `GET /configuracoes`: a pesquisa geral, sem login, os traz como o paciente os vê, como a prévia já fazia com o motivo |
| Sem os limites, a ajuda explica a regra sem números; a prévia espera por eles | O critério pede a ajuda sem números. A prévia precisa de um tamanho para a caixa de texto, e um número fixo era justamente o que o ticket tira |
| Salvar as notas ou os textos recarrega a ajuda e a prévia | Sem isso, quem salva e abre a Ajuda veria os números de antes por até cinco minutos |

## Ferramentas e skills usadas

- Claude Code, lendo a issue, o ticket 35 da API (as faixas e a vistoria), o contrato e os formulários do ticket 27.
- `pnpm api:tipos`, com o `openapi.json` da `develop` da API (`0fcc99d`).
- A API da `develop` com um banco descartável no Docker, o seed e os dados de demonstração, e o Playwright para usar a tela, tirar os prints e simular o toque e o teclado.
- A skill `web-design-guidelines`, com as regras atuais buscadas na fonte. Ela apontou a rolagem da confirmação passando para a página atrás, corrigida com `overscroll-behavior: contain`. Três pontos ficaram como estão, pelos motivos do registro do ticket 27: sem aviso ao sair com mudanças não salvas, aspas retas no texto e o botão chamado só "Salvar".

## Como foi verificado

- **Testes:** 609 em 61 arquivos, todos passando, com `pnpm lint`, `pnpm typecheck` e `pnpm build`. Cada commit da branch passa sozinho nos tipos, no lint e nos testes. Os testes usam limites, faixas e padrões diferentes dos de hoje, para provar que nenhum número ficou fixo: as frases das faixas nas pontas (nota 0 sozinha, só o 9 e o 10 normais), a ordem entre baixa e baixíssima, a confirmação, a ajuda com outros limites e sem resposta da API e a frase no registro de ações.
- **Com a API de verdade**, como Super Admin:
  - a nota baixa de 0 a 10 em "até 2" mostrou o aviso na baixíssima na hora, e o "Como fica" pediu a correção; em "até 5", o aviso sumiu e a frase ficou "De 0 a 2, baixíssima; de 3 a 5, baixa; de 6 a 10, normal";
  - o "Salvar" abriu a confirmação; "Cancelar" não mandou nada e devolveu o foco ao "Salvar"; "Salvar os limites" mandou só `{"notas":{"npsLimiteBaixa":5}}`;
  - mudar só o motivo salvou sem confirmação; salvar de novo sem mudança mostrou "Nada mudou";
  - com a baixíssima mudada no banco por trás da tela aberta, a API recusou a nova baixa, e o aviso dela apareceu em "Nota baixa", com o foco nele;
  - o tamanho 150 parou no campo; 800 foi salvo;
  - o registro de ações mostrou as três mudanças com o antes e o depois; a recusada não entrou;
  - a Ajuda e o "?" das notas baixas no dashboard passaram a dizer "5 ou menos"; a Ajuda da pesquisa, "as notas de 1 (Muito ruim) a 3 (Regular)" e "até 800 letras"; na prévia de Perguntas, a nota 3 abriu o motivo, com "0 de 800 letras";
  - com as duas leituras bloqueadas, a Ajuda explicou as regras sem números, e a prévia mostrou o aviso de sem conexão com "Tentar de novo".
- **Perfis:** o Gestor e o Visualizador leram os limites novos na Ajuda dos indicadores e receberam a tela de sem acesso em Configurações; o Gestor leu na Ajuda da pesquisa que quem muda é o Super Admin. A Ouvidoria, só nos testes automáticos.
- **Tamanhos:** 1366×768 e 360×740, este com toque simulado e também com o texto em 130%, sem rolagem horizontal. Em 360×740, a confirmação cabe na tela; com o texto em 130%, ela rola por dentro. Pelo teclado: a seta muda a nota, o Tab chega ao "Salvar", o Enter abre a confirmação, o Esc a fecha e o Enter no "Salvar os limites" grava.
- Os prints ficam fora do repositório, em `D:/fhdod/prints-ticket-28`.

## O que mudou em relação ao plano

- **Tipos da API:** o `pnpm api:tipos` com o `openapi.json` da `develop` da API não mudou o `schema.d.ts`, que já tinha o contrato do ticket 35 (veio junto na geração do ticket 29). Os nomes dos campos novos no registro de ações também já existiam, e foram reescritos para ler como na tela.
- **A confirmação vale só para os quatro limites**, como explicado nas decisões: o critério fala em "salvar um limite de nota".
- **A prévia de Perguntas espera os limites**: antes, ela abria com 500 fixos e sem o motivo enquanto a pesquisa geral carregava.

## Pendências e dúvidas

- **Antes de a tela chegar ao hospital**, falta o que a vistoria da API 35 deixou aberto: o hospital concordar que os limites mudem pelo painel, sabendo dos efeitos, e conferir o backup antes da migration nos bancos com avaliações.
- O toque foi conferido no modo celular do navegador, não num aparelho de verdade. Não foi testado com um leitor de tela: foi conferido que o "Como fica" fica numa região que ele anuncia sem interromper.
- O 400 da API para o tamanho dos textos fala em "caracteres", e a tela, em "letras". Só aparece se a API recusar um valor que o formulário aceitou.
- O gráfico de evolução não mostra o dia em que os limites mudaram (fora deste ticket): o registro de ações mostra a data.

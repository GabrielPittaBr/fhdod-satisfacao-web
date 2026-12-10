# Totem da pesquisa geral

10/12/2026 · Agente (Claude Code)

> Ticket [26](../tickets/26-totem-da-pesquisa-geral.md), issue [#68](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/68). Depende do ticket 33 da API ([GabrielPittaBr/fhdod-satisfacao-api#73](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/73), PR #75 de lá), `done` na `develop` de lá.
>
> O hospital ganha um totem para todos os setores, em `/totem`: a pesquisa do `/avaliar`, com a tela cheia e o reinício sozinho do totem de um setor. E os dois totens passam a contar o tempo pela hora do último toque, para a tela que apagou não voltar com as respostas de outra pessoa.

## O que foi feito

- **`/totem`** (`TotemGeralPage`): a escolha dos setores, as perguntas deles, a nota, o comentário e o agradecimento que recomeça sozinho. Grava com o canal `TOTEM`, usa a data de hoje e o turno da hora e só oferece o telefone na avaliação que a API classificou como baixa.
- **O comportamento do totem num lugar só**, usado pelas duas páginas:
  - `components/Totem.tsx`: o limite de tempo, o "Ainda está aí?" e o reinício;
  - `inatividade.ts`: a conta do tempo, sem React, para os testes simularem o relógio;
  - `useModoTotem`: a tela cheia, a tela acesa e o bloqueio do zoom, como antes;
  - `useConsultaDaPesquisa`: a busca da pesquisa, que tenta de novo a cada 30 s enquanto ela não abre.
- **O limite pela hora do último toque:** ao voltar de uma pausa, a tela confere a hora. Com o limite e o aviso vencidos, recomeça direto; no meio do aviso, mostra só os segundos que faltam.
- **Pesquisa geral:** o `useFluxoPesquisaGeral` recebe o canal e ganhou o `reiniciar`. O `/avaliar` e o `/totem` dividem o `CarregaPesquisaGeral` e o `EtapasDaPesquisaGeral`.
- **Painel:** o "Link do totem geral" em Setores, com o botão de copiar, e o tópico "O totem" da Ajuda, com o link de cada aparelho.
- **Tipos do contrato:** `schema.d.ts` gerado de novo, do `openapi.json` da `develop` da API (`62f5d3a`).
- **Docs:** `AGENTS.md`, README e plano do front.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| Os setores marcados na abertura também contam como avaliação em andamento | O ticket pede que os setores escolhidos sumam. Sem isso, quem marcasse o Raio-X e fosse embora deixaria o Raio-X marcado para a próxima pessoa |
| Quem volta da primeira pergunta à abertura continua em andamento, nos dois totens | As respostas ficam na memória para a pessoa seguir de onde estava. O totem do setor parava de contar o tempo ali, e a próxima pessoa começaria com a resposta da anterior já marcada |
| O reinício é desenhado na hora (`flushSync`) | Quando a tela acende, o primeiro desenho da página já é a abertura, sem passar pelas respostas da pessoa anterior |
| Um toque depois da pausa confere a hora antes de contar como toque | O toque pode chegar antes do evento de que a página voltou. Sem a conferência, ele renovaria o tempo da pessoa anterior |
| O aviso virou um `<dialog>` do navegador | Ele fica por cima do menu "Acessibilidade" aberto, prende o foco e o devolve a quem continua. A tecla Esc continua a avaliação |
| Sem os tempos na resposta da API, o `/totem` não abre e tenta de novo | O contrato deixa o `totem` opcional, embora a API sempre o mande. Um valor fixo no código é o que o ticket evita, e um totem sem limite é o problema que ele resolve |
| A pesquisa só recomeça com a busca do reinício se algo mudou nela | Antes, toda busca refazia a tela. No totem geral, isso apagaria os setores que a próxima pessoa já tivesse marcado enquanto a busca não voltava |
| No totem deitado, as margens são menores, a lista tem duas colunas e os rostinhos saem da abertura | Em 1366×768, o primeiro teste não mostrava nenhum setor sem rolar. Agora aparecem dois inteiros e o começo dos outros. As perguntas, com "Voltar" e "Pular", cabem inteiras nos dois totens |
| Cada tela da pesquisa abre no topo | Quem rolava a lista dos setores via a primeira pergunta com o logo e a barra de progresso cortados. Vale também no celular |
| O telefone segue a avaliação do setor marcado em "Sobre qual setor?" | O telefone vai para essa avaliação. O setor que vem marcado já é o primeiro que a API classificou como baixo |

## Ferramentas e skills usadas

- Claude Code, lendo a issue, o registro do ticket 33 da API, o plano e o código dos dois fluxos.
- A API da `develop` com um banco descartável no PostgreSQL de testes do Docker, o seed e os dados de demonstração.
- Playwright, com toque e relógio simulados.
- A skill `web-design-guidelines`, com as regras atuais buscadas na fonte. A revisão levou o prazo do aviso para a descrição do diálogo (`aria-describedby`), lida junto com o título. O bloqueio do zoom, que as regras proíbem, continua só no totem, como o plano do front decidiu.

## Como foi verificado

- **Testes:** 491 em 50 arquivos, todos passando, com `pnpm lint`, `pnpm typecheck` e `pnpm build`. Das 13 mutações feitas no limite de tempo, nos dois fluxos e na rota, os testes pegaram as 13.
- **`/totem`, com a API de verdade:**
  - dois setores, nota 4, comentário confirmado e abandono na tela do telefone: o comentário foi para a API, e a tela voltou à escolha sem nada marcado;
  - a pessoa seguinte, com nota 10, usou outra chave, não viu o telefone, e o agradecimento recomeçou em 15 s;
  - no banco, todas as avaliações ficaram com o canal `TOTEM` e o turno da hora; as abandonadas antes da nota, como interrompidas.
- **Tempo:** aviso aos 60 s e reinício 10 s depois. Com uma pausa de 30 min, a volta mostrou direto a abertura, com o texto no tamanho normal. Com uma de 65 s, o aviso mostrou 5 s.
- **`/totem/raio-x`:** o mesmo, com a volta à abertura e a nota baixa. O `/avaliar` ficou 10 min parado sem aviso nem reinício.
- **Falhas simuladas:** sem rede, sem setores ativos e sem os tempos, o totem tentou de novo sozinho e abriu quando a pesquisa voltou.
- **Tamanhos:** 1366×768, 1024×768, 1280×800, 768×1024 e 1080×1920, nos dois totens, sem rolagem horizontal, e o geral também com o texto em 130%. O fluxo pelo teclado em 1366×768. Setores e Ajuda em 1366×768 e 360×740.

## O que mudou em relação ao plano

- O plano do front só tinha o totem de um setor. Agora descreve os dois e a conta pela hora do último toque.
- Mudaram, além do que o ticket pede: o topo de cada tela da pesquisa, as margens do totem deitado e o tempo contado na abertura. Os três estão na tabela acima.

## Pendências e dúvidas

- Falta testar num tablet ou totem de verdade, com a tela apagando. Aqui, a pausa foi simulada andando o relógio sem rodar os `setTimeout`.
- Não foi testado com um leitor de tela; foi conferida só a árvore de acessibilidade.
- Se a internet cair logo depois de um reinício, a busca que falha troca a tela por "Não deu para abrir a pesquisa", mesmo se alguém já tiver começado. O totem do setor já era assim.

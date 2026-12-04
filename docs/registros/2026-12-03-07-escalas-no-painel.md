# Escalas no painel: importar a planilha e ver quem estava no plantão

03/12/2026 · Agente (Claude Code)

> Ticket [23](../tickets/23-escalas-no-painel.md), issue [#37](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/37). Depende do ticket 25 da API ([GabrielPittaBr/fhdod-satisfacao-api#50](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/50), PR #62 de lá), `done` na `develop` de lá, com o formato da planilha decidido no ticket 24 de lá (`docs/escalas.md`), e do ticket 14 daqui, o menu em grupos.
>
> A página "Escalas" (`/painel/escalas`) importa a planilha de escala do hospital em duas etapas: o envio devolve uma prévia, e só a confirmação grava. Com a escala no sistema, o detalhe de cada avaliação, em Respostas, mostra quem estava no plantão do setor, no dia e no turno do atendimento. A avaliação fica ligada à equipe do plantão, nunca a um profissional sozinho: a pesquisa é anônima e não pergunta quem atendeu.

## O que foi feito

- **Tipos do contrato:** o `schema.d.ts` foi gerado de novo, do `openapi.json` da `develop` da API no merge da PR #62 (`8c125c2`): as rotas das escalas e a `equipe` do detalhe da resposta. O `tipos.ts` ganhou os nomes das escalas (`Escala`, `PreviaDaEscala`, as propostas, `ConfirmacaoDaEscala`, `EquipeDoPlantao`...).
  - O gerador (`scripts/api-tipos.mjs`) passa a descrever o binário do contrato (`format: binary`) como `Blob`: a planilha vai no corpo como veio.
  - O contrato de lá já tinha as sugestões de resposta (ticket 28 de lá, ticket 19 daqui). As ações e os campos novos do registro ganharam nome em `lib/rotulos.ts`, porque ele é tipado pelos enums: "Enviou a planilha de escala", "Confirmou a escala" e "Mudou as sugestões do comentário do setor", e o grupo "Escalas" no filtro "Ação".
- **`features/escalas/api.ts`**, uma função por rota: `listarEscalas` (`GET /escalas`), `baixarModelo` (`GET /escalas/modelo.xlsx`, pelo `pedirArquivoComToken`), `importarPlanilha` (`POST /escalas/importar`) e `confirmarEscala` (`POST /escalas/:id/confirmar`).
  - O envio passa pelo `pedirComToken`: o arquivo vai no corpo, com o tipo do Excel no `Content-Type`, o nome em `?arquivo=` e um `bodySerializer` que devolve o próprio arquivo.
  - Num 401, a chamada repetida manda o arquivo inteiro de novo.
- **Página `/painel/escalas`** (`features/escalas/pages/EscalasPage.tsx`):
  - no topo, "Como importar" (a seção da Ajuda) e "Baixar o modelo";
  - **Importar a planilha:** o campo do arquivo (`CampoArquivo`, novo em `components/formulario.tsx`) e "Ler a planilha". O erro do arquivo que não serve vem da API e fica embaixo do campo. Para quem não enxerga todos os setores, a frase "Você importa só as linhas dos seus setores", com os nomes;
  - **Prévia:** o resumo (plantões, profissionais novos e linhas com problema); as linhas com problema, com o número e o que corrigir, e os avisos; as mudanças propostas; os plantões por setor e turno; os profissionais, novos e já cadastrados; e a confirmação, com a data de início na escala semanal ou o período da escala com datas;
  - **Mudanças propostas** (só o Super Admin as recebe): uma caixa por turno para ajustar ou criar; uma seleção por setor novo ("Criar o setor…", "Juntar ao setor…" ou "Deixar as linhas de fora"), com a sugestão da API já escolhida; e uma caixa por setor fora da planilha, para desativar, desmarcada;
  - **Escala gravada:** um aviso com os plantões, os setores, o período, as linhas que ficaram de fora e quantas avaliações passam a mostrar a equipe;
  - **Escalas importadas:** da mais recente para a mais antiga, dez por página, com o período, os setores, os plantões, quem enviou e quando. O rascunho, marcado "Rascunho: não vale", ocupa uma linha só.
- **`escolhas.ts`** guarda as escolhas fora da tela: as iniciais (as sugestões da API), o corpo da confirmação e a validação. **`textos.ts`** tem as frases do período, dos horários, das contagens e das propostas de turno.
- **Menu:** "Escalas" (ícone `CalendarDays`, `escalas:gerenciar`) em Administração, depois de Usuários, com a `descricao` da Ajuda, e a rota com a mesma permissão.
- **Respostas:** "Quem estava no plantão" no fim do detalhe (`QuemEstavaNoPlantao.tsx`). Mostra a equipe do turno, com a função e o horário, e a da noite anterior primeiro; ou "A escala deste dia não tinha ninguém neste setor e turno"; ou "Sem escala importada para este dia".
- **Ajuda:** a seção "Escalas" (`escalas:gerenciar`). Ela traz o passo a passo, a planilha e o modelo, os turnos e os setores (o texto muda para quem não ajusta os cadastros), que a avaliação é da equipe e não de um profissional, e o que acontece ao importar de novo. A seção do registro de ações passou a citar as escalas.
- **`src/lib/baixar.ts`:** o `baixar` saiu do dashboard, para o modelo e as exportações salvarem do mesmo jeito.
- **Docs:** o README (o painel, os endereços e os dados de demonstração), o `AGENTS.md` (o escopo `escalas`, o envio de arquivo, o menu, a regra da página e o gerador) e o plano do front.
- **Testes:** 29 novos.
  - `escalas/api.test.ts` (9): a lista com a página, o modelo com o nome da API, o arquivo que chega com os mesmos bytes, o tipo do Excel e o nome na query, o nome com acentos, a renovação num 401 com o arquivo inteiro, o erro do arquivo no campo, a confirmação com as escolhas, o 409 e o 404.
  - `escolhas.test.ts` (8) e `textos.test.ts` (6): as sugestões como escolhas iniciais, o corpo da confirmação com e sem mudanças, a escala com datas sem a data de início, a prévia do Gestor, as validações e as frases.
  - `QuemEstavaNoPlantao.test.tsx` (3): sem escala, turno vazio e a equipe com a noite anterior.
  - `menu.test.ts` (1): o item para o Super Admin e o Gestor, e não para a Ouvidoria e o Visualizador. O `rotas.test.ts` confere a rota sozinho, por ela estar no menu.
  - `secoes.test.ts` (1): a seção da Ajuda só para quem tem `escalas:gerenciar`.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| A tela segue o contrato da API: uma planilha para o hospital inteiro, sem escolher setor e mês | O ticket 25 da API foi revisado com o que o ticket 24 decidiu, e pede ao front "a mesma revisão". O `AGENTS.md` diz que, quando a API devolve algo diferente do que a tela esperava, vale a API |
| As linhas com problema não bloqueiam a confirmação. O botão diz quantas ficam de fora ("Confirmar sem as 2 linhas com problema") | A regra é da API (seção 8 do `docs/escalas.md` de lá): um erro de digitação não trava a escala do hospital inteiro. O rótulo do botão deixa a consequência à vista antes do toque. Só quando nada pode ser gravado a confirmação fica bloqueada |
| Uma seleção por setor novo, no lugar de três opções e uma seleção a mais para "juntar" | A planilha de referência tem nove setores novos, e as três opções de cada um deixavam a prévia comprida demais. A seleção nativa funciona com teclado, toque e leitor de tela. O valor junta a ação e o setor (`JUNTAR:5`), então não existe "juntar sem setor" |
| O setor sugerido já está entre as opções antes de a lista de setores chegar | A seleção nasce com a sugestão da API, sem trocar de valor quando o `GET /setores` responde |
| Juntar e desativar se travam: o setor que recebe linhas não pode ser desativado, e o setor marcado para desativar sai das opções de juntar | A API recusaria a confirmação (400). Na tela, a pessoa vê o motivo ("Vai receber as linhas de Clínica Médica"). A validação do `escolhas.ts` fica como garantia |
| Todas as escolhas vão na confirmação, também as iguais à sugestão | O corpo não depende do padrão da API, e os testes conferem o que de fato vai |
| A prévia não refaz as contas quando a pessoa muda uma escolha | "O front nunca recalcula" é regra do `AGENTS.md`. A prévia avisa que os números contam com as sugestões e que a conta é refeita ao confirmar. O aviso da gravação mostra as contas da API: as linhas que ficaram de fora e as avaliações ligadas |
| A data de início começa em hoje e aceita dias passados | Hoje é o padrão da API. Importar a escala que já valia desde o dia 1 liga as avaliações desde então |
| O arquivo vai cru no corpo, pelo `pedirComToken`, e o gerador descreve o binário como `Blob` | O contrato pede o `.xlsx` no corpo, com o tipo do Excel. Sem o `bodySerializer`, o openapi-fetch mandaria JSON: o teste de mutação mostrou os bytes trocados por `{}`. Com o `Blob` no contrato gerado, o `api.ts` não precisa de conversão de tipo. O arquivo escolhido se lê de novo, então a renovação num 401 funciona (teste) |
| Os rascunhos aparecem na lista numa linha só, sem botão de confirmar | A API os devolve no `GET /escalas`, mas não tem rota para ler a prévia de novo, e confirmar sem ver a prévia não é seguro. A linha diz o caminho: enviar a planilha de novo. Cada envio sem confirmar deixa um rascunho: com o período e os setores, oito rascunhos dos testes ocupavam a primeira página inteira no celular |
| "Quem estava no plantão" no fim do detalhe da resposta | Quem lê a avaliação (a Renata, a Marta) vê primeiro o que o paciente respondeu. A equipe é o contexto do atendimento, com a frase de que a avaliação é da equipe |
| A frase do Gestor usa os setores da sessão (`todosSetores`) | O `AGENTS.md` não deixa a tela decidir pelo nome do perfil. O que a tela sabe é o escopo do `/auth/me` |
| O foco vai para o título da prévia, para o arquivo ao voltar e para o aviso ao gravar | A parte da tela que tinha o foco some a cada etapa: quem usa teclado ou leitor de tela continua de onde está. O aviso e o título têm `scroll-mt`, para o cabeçalho fixo não os cobrir |
| Os tipos vêm da `develop` da API no merge da PR #62, e não da `develop` de agora | A PR #63 da API (gravação de cada resposta) entrou durante esta entrega e muda a pesquisa e as respostas, que são do ticket 24 daqui (#38). Os tipos de depois dela quebrariam telas fora deste ticket |
| As ações e os campos das sugestões ganharam nome aqui | O `rotulos.ts` é tipado pelos enums do contrato: sem os nomes, o `pnpm typecheck` não passa. As telas das sugestões continuam no ticket 19 |

## Ferramentas e skills usadas

- Claude Code, lendo a issue, os tickets 24 e 25 da API, o `docs/escalas.md` e o `openapi.json` de lá, e o código das telas de Respostas, Telas de TV e Registro de ações, que serviram de molde.
- `gh`, para a issue, a etiqueta e os PRs abertos.
- A API da `develop` (`8c125c2`) num worktree próprio, com um banco descartável no PostgreSQL de testes do Docker, o seed e os dados de demonstração.
- O painel do navegador do Claude Code, para a página e a Ajuda. O Playwright foi usado para o envio da planilha, porque o painel não escolhe arquivos, e para os tamanhos de tela, o teclado e as contas de dois perfis.
- O `exceljs` da API, para gerar uma planilha de teste com linhas erradas e nomes inventados. As outras planilhas foram as de `docs/modelos/` da API, também inventadas.
- A skill `web-design-guidelines`, com as regras atuais buscadas na fonte. Ela apontou quatro coisas, corrigidas:
  - o espaço inseparável em "5 MB";
  - o indicador de carregamento nos botões "Ler a planilha" e "Confirmar";
  - o `scroll-mt` nos elementos que recebem o foco;
  - o hover do botão do seletor de arquivo.

  O que ficou de fora está em "O que mudou em relação ao plano".

## Como foi verificado

- **Testes:** 307 em 41 arquivos, todos passando. `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passaram. A página sai num pedaço próprio do build (20 kB), baixado só por quem a abre.
- **1366×768, Super Admin:**
  - sem arquivo, o aviso do formulário, com o foco no campo. Com um arquivo que não é planilha, a mensagem da API embaixo do campo;
  - o modelo de exemplo da API: 12 plantões em 2 setores, 3 setores fora da planilha, desmarcados;
  - a planilha de referência: 9 setores novos, 7 com "Juntar ao setor Ambulatório" já escolhido. As travas de juntar e desativar funcionaram nos dois sentidos;
  - a confirmação com a Dermatologia de fora e o início em 01/12/2026: o corpo conferido na rede, o aviso "57 plantões em Ambulatório, Cirurgia Geral, Pronto Atendimento e UTI Adulto", com 11 avaliações ligadas, e a lista atualizada;
  - a planilha com linhas erradas: duas linhas de fora, com o número e o que corrigir, a proposta do turno "Madrugada" e o botão "Confirmar sem as 2 linhas com problema";
  - "Baixar o modelo" salvou `modelo-de-escala.xlsx`;
  - o Registro de ações: "enviou a planilha de escala", "confirmou a escala", "criou o setor UTI Adulto", com os setores de cada ação.
- **Gestor (Marta, do Pronto Atendimento e da Internação):** no menu, Administração com Escalas e Registro de ações. A lista mostra só os setores dela. A prévia da planilha de referência veio sem propostas, com o aviso "42 linhas de setores que não são seus ficaram de fora".
- **Respostas:** o detalhe de cinco avaliações:
  - a noite do Pronto Atendimento, com os dois médicos da noite anterior primeiro;
  - a manhã sem ninguém na escala;
  - o Raio-X, sem escala;
  - o Ambulatório, com as linhas juntadas;
  - a Internação, com a escala da demonstração.
- **360×740:** a página, a prévia da planilha de referência e o detalhe da resposta sem rolagem para o lado, conferido pela largura do documento e de cada elemento.
- **Teclado:** o Enter envia, o foco vai para o título da prévia e o Tab passa pelas escolhas. O espaço marca e desmarca, e "Enviar outra planilha" devolve o foco ao campo do arquivo.
- **Ajuda:** `/painel/ajuda#escalas` abre na seção.
- **Console:** só o 400 esperado do arquivo que não é planilha.

## O que mudou em relação ao plano

- **"Escolher o setor e o mês" ao importar:** não existe. A API lê a planilha do hospital inteiro: o Gestor importa só as linhas dos seus setores, e as outras ficam de fora, com um aviso. A escala semanal ganha a data de início na confirmação, e a com datas vale nos dias dela.
- **"Os plantões por dia e turno":** a prévia da API traz os plantões por setor e turno, e a tela mostra assim.
- **"Com problemas, a confirmação fica bloqueada":** a API decidiu o contrário. A lista diz o que corrigir, e o botão diz quantas linhas ficam de fora. A confirmação só fica bloqueada quando nenhuma linha pode ser gravada.
- **"Por setor e mês, com a versão":** a API não tem mês nem versão. Cada importação é uma escala, com o período em que vale, os setores, quem enviou e quando, e se é rascunho. A página explica que vale a confirmada mais recente para cada setor e dia.
- **A mais do que a issue previa:** as mudanças propostas nos turnos e nos setores, com as escolhas, que vieram do ticket 25 da API.
- **Revisão da skill, o que não foi aplicado:**
  - os títulos com iniciais maiúsculas, que não valem para o português;
  - as aspas curvas na Ajuda, que segue as aspas retas do resto da página;
  - a lista de profissionais sem virtualização: ela só aparece quando a pessoa a abre e tem poucas centenas de nomes;
  - a página da lista no endereço: fica em memória, como em Respostas e em Pedidos de retorno;
  - o aviso ao sair com uma prévia aberta: o rascunho fica na API, enviar de novo é rápido, e o painel não tem esse aviso em outras telas.

## Pendências e dúvidas

- **Notas por plantão e equipe no dashboard:** ficam para depois do `GET /dashboard/equipes` na API, fora deste ticket.
- **A PR #63 da API (gravação de cada resposta)** já está na `develop` de lá, e os tipos daqui não a têm. O ticket 24 daqui (#38) gera os tipos de novo.
- **O PR #47 daqui (os números da TV)** também mexe no `schema.d.ts`. O que entrar depois na `develop` gera os tipos de novo a partir da API.
- **O rascunho não reabre:** se a API devolver a prévia num `GET /escalas/:id`, a lista pode reabrir o rascunho em vez de pedir a planilha de novo. É uma rota nova, a combinar com a API.
- **Os números da prévia não acompanham as escolhas:** uma rota que refaça a prévia com as escolhas, antes de confirmar, mostraria os números de verdade. Também a combinar com a API.
- **A planilha oficial do hospital** ainda não chegou (ticket 20 da API, na homologação). Quando chegar, vale testar a importação com ela, sem trazê-la para o repositório.

# Sugestões de resposta na pesquisa e no cadastro de perguntas

04/12/2026 · Agente (Claude Code)

> Ticket [19](../tickets/19-sugestoes-de-resposta.md), issue [#33](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/33). Depende do ticket 28 da API ([GabrielPittaBr/fhdod-satisfacao-api#53](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/53)), `done` na `develop` de lá: a pergunta de 1 a 5 guarda até 5 frases do motivo (`sugestoes`), o setor guarda as do comentário, por tipo (`GET` e `PUT /setores/:setorId/sugestoes-do-comentario`), e as duas pesquisas as entregam (`motivo.sugestoes` e `setor.sugestoesDoComentario`).
>
> Para a pessoa não precisar escrever, a pesquisa mostra frases prontas acima da caixa do motivo e da do comentário. Ela toca numa, e a frase vai para a caixa de texto, onde dá para mudar antes de enviar. No painel, quem cuida das perguntas escolhe as frases num catálogo do front ou escreve as suas.

## O que foi feito

- **Catálogo** (`features/perguntas/sugestoes.ts`): 11 frases para o motivo, que servem a qualquer etapa do atendimento, e de 4 a 6 para cada tipo de comentário. As regras das listas ficam em funções puras, as mesmas do formulário e dos testes:
  - `alternarSugestao`: marca no fim ou desmarca, sem passar de 5;
  - `adicionarSugestao`: a frase própria, sem os espaços das pontas, recusada quando vazia, com mais de 80 caracteres, repetida (sem olhar as maiúsculas, como a API) ou com a lista cheia, cada caso com a sua mensagem;
  - `frasesProprias`: as escolhidas que não estão no catálogo.
- **Escolha das frases** (`features/perguntas/components/EscolhaDeSugestoes.tsx`), a mesma nos dois lugares do painel:
  - as frases do catálogo em caixas de marcar; com 5 escolhidas, as outras ficam desabilitadas;
  - as frases escritas na hora aparecem marcadas depois das do catálogo, com "(escrita aqui)", para dar para desmarcá-las;
  - a contagem ("3 de 5 frases"), anunciada ao leitor de tela;
  - "Escrever outra frase", com até 80 caracteres, o contador de letras e "Pôr na lista" (o Enter também põe, sem enviar o formulário);
  - o erro da API para a lista, embaixo dela.
- **Formulário da pergunta** (`PerguntasPage.tsx`): na pergunta de rostinhos, "Sugerir motivos para a nota ruim", desligado por padrão e ligado na pergunta que já tem frases. As frases vão sempre no corpo, também a lista vazia: sem o campo, a edição manteria as que a pergunta tinha. O erro da API em `sugestoes` vai para a escolha das frases pelo `aplicarErroDaApi`.
- **Comentário no fim da pesquisa** (`features/perguntas/components/ComentarioNoFim.tsx`): um bloco embaixo das perguntas do setor, com os quatro tipos lado a lado (um embaixo do outro no celular), as frases de cada um e "Editar". Cada tipo abre o seu formulário, com a mesma escolha das frases; o `PUT` leva as quatro listas, a do tipo editado trocada. O erro da API vem no campo do tipo (`RECLAMACAO`...), que é o campo do formulário.
- **`api.ts` de perguntas:** `buscarSugestoesDoComentario` e `salvarSugestoesDoComentario`, com os tipos do contrato (`DadosSugestoesDoComentario`).
- **Prévia de Perguntas:** a etapa do motivo mostra as frases da pergunta, na ordem em que a pesquisa as mostra.
- **Pesquisa:**
  - `features/pesquisa/sugestoes.ts`: `colocarSugestao` (a frase no fim do texto), `jaNaCaixa`, `cabeNaCaixa`, `sugestoesDoTipo` e `sugestoesDoSetor`;
  - `components/SugestoesDeResposta.tsx`: os botões acima da caixa, usados pela `EtapaMotivo` e pela `EtapaComentario`. Sem frases, nada aparece;
  - os dois hooks do fluxo devolvem `sugestoesDoComentario`: o de um setor, as do setor; o da pesquisa geral, as do setor de "Sobre qual setor?";
  - no comentário, as frases são as do tipo escolhido, e o texto fica quando o tipo muda.
- **Ajuda:** "As frases prontas", na seção da pesquisa: o que a pessoa vê e onde se escolhem as frases.
- **Testes:** 45 novos.
  - `perguntas/sugestoes.test.ts` (16): as frases do catálogo cabem na API, não se repetem e não marcam gênero; marcar, desmarcar e o limite de 5; a frase própria (espaços, vazia, 80 caracteres, repetida, lista cheia, fica para desmarcar).
  - `EscolhaDeSugestoes.test.tsx` (5): a contagem, as frases desabilitadas com 5, a frase própria marcada, os 80 caracteres e o erro da API ligado ao grupo.
  - `pesquisa/sugestoes.test.ts` (10): tocar põe a frase no fim, não repete (nem com maiúsculas, nem depois de mudada), não passa do limite; as frases mudam com o tipo e com o setor; sem frases, lista vazia.
  - `SugestoesDeResposta.test.tsx` (8): o que o leitor de tela ouve, 48 px e 18 px, a frase que não cabe desabilitada, nada sem frases, as do motivo acima da caixa e as do comentário pelo tipo.
  - `perguntas/api.test.ts` (6): as sugestões na criação e na edição (também a lista vazia), o erro no campo `sugestoes`, a leitura e a gravação das do comentário, o erro no campo do tipo e o 403.
- **`AGENTS.md`, plano do front e README:** a regra das sugestões de resposta.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| O catálogo no front, e a API guarda só as frases escolhidas | O ticket e o ticket 28 da API: as frases do catálogo mudam com a revisão do time, sem migração, e a pesquisa recebe só o que cada pergunta e cada setor escolheram |
| As frases do motivo são gerais ("Esperei muito tempo", "Faltou informação"), e não uma lista por categoria | A pergunta de rostinhos pode ser de qualquer etapa. Uma lista só, curta, cabe numa tela do formulário; o que for da etapa entra como frase própria |
| Um teste confere que nenhuma frase do catálogo marca o gênero de quem responde | O critério do ticket. A conferência pega a primeira pessoa com uma palavra que concorda com quem fala ("Fui mal atendido"), e não frases sobre o lugar ("O lugar estava sujo") |
| A pesquisa mostra as frases na ordem em que foram marcadas, e a escolha diz isso | O ticket não diz a ordem. A da marcação é a que quem escolhe controla sem arrastar nada; a prévia mostra o resultado |
| "Sugerir motivos" ligado sem nenhuma frase não salva: "Marque ou escreva ao menos uma frase, ou desligue as sugestões" | Ligado e vazio, a pesquisa ficaria igual a desligado, e quem salvou acharia que as frases existem |
| As frases sempre vão no corpo da pergunta, e a lista vazia quando a opção está desligada ou o tipo não é de rostinhos | Sem o campo, o `PATCH` mantém as frases que a pergunta tinha: desligar a opção não as tiraria. A API aceita a lista vazia em qualquer tipo |
| O Enter no campo da frase própria põe a frase na lista, e não salva a pergunta | É o que se espera de um campo de "pôr na lista"; salvar com o Enter perderia a frase digitada |
| O erro da frase própria tem `role="alert"` | O foco fica no campo depois do Enter: sem o anúncio, quem usa leitor de tela não saberia por que a frase não entrou (revisão da `web-design-guidelines`) |
| Um formulário por tipo de comentário, e não um com os quatro | Com quatro listas e quatro campos, o diálogo ficaria comprido demais no celular. O `PUT` troca as quatro juntas, então as outras três vão como estavam, e o erro da API cai no campo do tipo editado |
| O bloco do comentário embaixo das perguntas, na largura toda | As frases do comentário são do setor, e não de uma pergunta; a prévia continua ao lado da lista |
| Tocar põe a frase no fim, como frase nova: um ponto antes, se o texto não terminar em pontuação; depois de uma vírgula, com a primeira letra minúscula | O ticket pede a frase no fim do que já está escrito. Assim, duas frases tocadas viram "Esperei muito tempo. Faltou informação", que se lê bem no detalhe da resposta |
| A frase já está na caixa quando aparece como palavra inteira, sem olhar as maiúsculas | O critério "tocar de novo não repete" vale também quando a pessoa já mudou o texto ("Esperei muito tempo, quase duas horas"). "Faltou informações" não conta como "Faltou informação" |
| A frase que não cabe no limite de letras fica desabilitada; o texto da pessoa nunca é cortado | O critério "sem passar do limite". Cortar a frase no meio ou o que a pessoa escreveu seria pior que não pôr |
| A frase que já está na caixa ganha o sinal de marcada (✓), e não `aria-pressed` | Tocar de novo não tira a frase, então o botão não alterna. O leitor de tela ouve ", já está na caixa de texto" ou ", pôr na caixa de texto" junto da frase, e um aviso educado ("Na caixa de texto: ...") a cada toque |
| O foco fica no botão tocado | A pessoa pode tocar em mais de uma frase seguida; quem quiser escrever passa para a caixa, logo abaixo |
| No comentário, trocar o tipo troca as frases e mantém o texto | O que a pessoa escreveu não se perde por ter mudado de ideia sobre o tipo |
| Na pesquisa geral, as frases do comentário são as do setor de "Sobre qual setor?" (`sugestoesDoSetor`, no hook) | O critério do ticket. O hook devolve o mesmo campo nos dois fluxos, e a tela das etapas não precisa saber qual é |
| Os tipos não foram gerados de novo | O `schema.d.ts` da `develop` já tem o contrato do ticket 28. O `openapi.json` da `develop` da API tem também o ticket 30 de lá (cada resposta gravada na hora), que é da issue #38 daqui e mudaria o envio |

## Ferramentas e skills usadas

- Claude Code, lendo a issue, o ticket 28 da API, o contrato, os dados de demonstração de lá, o `AGENTS.md`, o fluxo da pesquisa e a página de Perguntas.
- O painel do navegador do Claude Code e o Playwright (para os prints), com a API da `develop` num banco descartável do contêiner de testes (porta 5433), com o seed e os dados de demonstração. O banco foi apagado no fim; o banco de desenvolvimento não foi tocado.
- A skill `web-design-guidelines`, nos componentes novos e nos alterados. Corrigido: o erro da frase própria sem anúncio ao leitor de tela (`role="alert"`). No navegador, também: a legenda e a contagem da escolha encavaladas (a legenda não é item da grade) e o campo da frase própria estreito no celular (o botão vai para baixo). Não seguido:
  - aspas curvas: o projeto usa as retas (`&quot;`) em todas as telas;
  - maiúsculas em cada palavra dos títulos: em português, só a primeira;
  - o aviso de alterações não salvas: nenhum diálogo do painel tem, e seria uma mudança de todos os formulários;
  - um estado de passar o mouse no botão da frase que já está na caixa: o estado marcado já é o destaque, e o botão não muda nada ao ser tocado de novo.

## Como foi verificado

- **Testes:** 352 em 45 arquivos, todos passando.
- **No navegador**, com a API e os dados de demonstração:
  - **360×740, `/s/pronto-atendimento`:** "Ruim" na recepção mostra as 3 frases da pergunta, com 48 px de altura, texto de 18 px e quebra de linha, sem rolagem para o lado. Tocar em duas pôs "Demorou para me chamar. Faltou cordialidade"; tocar de novo na primeira não a repetiu; o texto foi editado na caixa. Com o teclado, Tab do título à primeira frase, Enter e Espaço põem a frase, com o foco visível. A pergunta do tempo de espera mostra as frases dela.
  - **Comentário:** com a avaliação baixa, abre em "Reclamação" com as frases dela; Elogio e Sugestão trocam as frases, Outro (sem frases no setor) fica só com a caixa, e o texto continua. O banco gravou o motivo editado no item da pergunta e o comentário com as frases tocadas.
  - **`/avaliar`, com o Laboratório e o Pronto Atendimento:** em "Sobre qual setor?", o Laboratório (sem frases) fica só com a caixa e o Pronto Atendimento mostra as dele.
  - **Totem:** em pé (1080×1920), a etapa do motivo cabe sem rolagem; deitado (1280×800), rola na vertical, como já rolava (pendência do ticket 18).
  - **1366×768, painel, como gestora:** no formulário da pergunta, ligar a opção, marcar, a frase repetida recusada (com o Enter, sem salvar), a frase própria, o limite de 5 (as outras 7 desabilitadas) e a sexta recusada. Salvar deu "Pergunta atualizada", e a auditoria da API registrou a edição. A prévia mostra as 5 frases na ordem da marcação. No bloco do comentário, as frases da reclamação foram salvas, e a auditoria registrou `edicao_de_sugestoes_do_comentario`.
  - **360×740, painel:** o bloco em uma coluna e os diálogos sem rolagem para o lado; o Escape fecha o formulário e devolve o foco ao lápis. A Ajuda mostra "As frases prontas".
  - Nenhum erro no console nem nos logs da API.
- **Não conferido no navegador:**
  - o erro de validação da API chegando ao campo: o front não deixa montar uma lista inválida, e o cliente da API guarda o `fetch` ao ser criado, então não dá para simular a recusa na página. Os testes do `api.ts` cobrem os detalhes no campo, e o `aplicarErroDaApi` é o mesmo dos outros formulários;
  - o reinício do totem pelo tempo: o motivo vive no redutor, que o reinício apaga (teste do ticket 18), e o comentário vive no estado da tela, que sai com ela;
  - a opção só na pergunta de rostinhos: a tela a mostra só com o tipo `ESCALA_1_5` (código), e o corpo leva a lista vazia nos outros tipos.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passaram.

## O que mudou em relação ao plano

- **Revisão do time:** o agente escreveu as frases do catálogo. A revisão delas fica para o PR, antes do merge.
- **"3 de 5":** a contagem diz "3 de 5 frases" e, com a lista cheia, "Para marcar outra, desmarque uma".
- **A opção ligada sem frase** não salva (ver as decisões); o ticket não falava desse caso.

## Pendências e dúvidas

- **Revisar as frases do catálogo** (`features/perguntas/sugestoes.ts`) no PR.
- **A frase própria digitada e não posta na lista** se perde ao salvar a pergunta. Se fizer falta, o "Salvar" pode pôr a frase pendente antes de enviar.
- **Gênero no texto da pesquisa:** o título da etapa do turno, "Em que período você foi atendido?", ainda marca o masculino. Fica para um ajuste de texto à parte.
- **Totem deitado (1280×800):** com as frases, a etapa do motivo rola um pouco mais. Continua a pendência do ticket 18, de um ajuste de altura para o totem deitado.
- **Saber quais frases são mais usadas:** fora deste ticket e do 28 da API, porque a frase escolhida não é gravada separada do texto.

# Menu lateral em grupos, com categorias e turnos em páginas separadas

02/12/2026 · Agente (Claude Code)

> Ticket [14](../tickets/14-menu-lateral-em-grupos.md), issue [#28](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/28). Só no front, sem mexer na API.
>
> O menu do painel tinha oito itens em três blocos sem título, e "Categorias e turnos" juntava dois assuntos numa página só: quem procurava os turnos precisava saber que eles moravam com as categorias. Agora o menu tem grupos com título, e categorias e turnos têm uma página cada. Os próximos itens (as perguntas, no ticket 15; o registro de ações, no 16; as escalas, no 23) entram no grupo do assunto deles.

## O que foi feito

- **Menu em grupos** (`components/layout/menu.ts`): o `MENU` virou uma lista de grupos (`GrupoDoMenu`, com `titulo` e `itens`). O `gruposDoMenu` tira os itens que a pessoa não pode abrir e some com o grupo que fica vazio.

  | Grupo | Itens |
  | --- | --- |
  | Resultados | Indicadores, Respostas, Pedidos de retorno |
  | Pesquisa | Setores e perguntas, Categorias, Turnos |
  | Administração | Usuários, Telas de TV |
  | Sem título, no fim | Ajuda |

- **O menu na tela** (`PainelLayout.tsx`), no computador e no celular:
  - o título de cada grupo aparece acima dos itens, e a lista é rotulada por ele (`aria-labelledby`): o leitor de tela diz "lista Resultados, 3 itens";
  - os grupos rolam sozinhos quando não cabem na altura, e a Ajuda fica fora da rolagem, sempre à vista embaixo deles;
  - ao abrir o menu do celular, ou ao trocar de página, o item da página atual entra na parte visível da rolagem.
- **Categorias e Turnos em páginas próprias** (`features/cadastros/pages/`): o `CadastrosPage` foi dividido em `CategoriasPage` (`/painel/categorias`, ícone `Tags`, `categorias:gerenciar`) e `TurnosPage` (`/painel/turnos`, ícone `Clock`, `turnos:gerenciar`).
  - Os formulários e as listas são os de antes.
  - O botão "Nova categoria" ou "Novo turno" foi para o topo da página, como em Usuários, Setores e Telas de TV.
  - Os nomes muito longos quebram a linha em vez de passar da caixa.
- **O endereço antigo:** `/painel/cadastros` leva a `/painel/categorias`. O `loader` da rota devolve o `replace` do React Router, então o "Voltar" não cai de novo no endereço antigo.
- **Rotas num arquivo próprio:** a tabela saiu do `router.tsx` para o `app/rotas.tsx`; o `router.ts` só chama o `createBrowserRouter`. Assim os testes abrem as rotas num roteador em memória, sem navegador.
- **Ajuda:** "O menu do painel" mostra os itens por grupo, com os títulos (um `h3` por grupo), e uma frase diz onde fica o menu no computador e no celular. Nenhum outro texto da Ajuda citava "Categorias e turnos" nem o endereço antigo.
- **Dois defeitos que já existiam**, achados na verificação e corrigidos:
  - no celular, com o texto em 130%, o botão do usuário no cabeçalho não encolhia (o `Button` do shadcn tem `shrink-0`). A página ficava com 405 px numa tela de 360, o navegador a encolhia, e a Ajuda saía da tela no menu do celular. O botão agora encolhe e corta o nome com reticências;
  - ao fechar um formulário em diálogo (o "Cancelar" ou o Esc), o foco caía no `<body>`, e quem usa o teclado voltava ao começo da página. O `DialogoFormulario` (`components/crud.tsx`) agora devolve o foco ao botão que o abriu. Vale para todos os cadastros: categorias, turnos, setores, perguntas, usuários e telas de TV.
- **Documentos:** o README cita os grupos e as rotas novas; o `AGENTS.md` ganhou a regra do menu, a volta do foco nos diálogos e onde ficam as rotas.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| O título do grupo é um parágrafo, e a lista é rotulada por ele com `aria-labelledby`, sem virar `h2` | É o que o critério pede (cada lista rotulada pelo título). Como títulos, os três grupos viriam antes do `h1` da página em todas as telas e encheriam a navegação por títulos do leitor de tela com o mesmo menu |
| O título em letras pequenas, maiúsculas e cinza (`text-muted-foreground`, contraste de 6,6:1 sobre o branco) | Separa o título dos itens, que são links de 15 px com ícone, sem cor nova no `globals.css`. O leitor de tela lê a palavra normal, porque a caixa alta é só do CSS |
| Só os grupos com título rolam; a Ajuda fica fora da rolagem, embaixo | O critério pede a rolagem "sem esconder a Ajuda". A Ajuda é para onde vai quem se perdeu: com o texto em 130% num notebook de 1366×768, os grupos do Super Admin têm 637 px para 556 visíveis, e a Ajuda continuaria embaixo da dobra se rolasse junto. Com espaço sobrando, ela fica logo abaixo dos grupos, como antes |
| O item da página atual entra na parte visível ao abrir o menu | O menu do celular é montado de novo a cada abertura e começava do topo: com o texto em 130%, quem estava em Telas de TV não via o item marcado. As contas usam o `getBoundingClientRect` num efeito, nunca durante a renderização |
| Uma folga de 0,5 rem em volta da rolagem | A rolagem corta o que passa da caixa, e o contorno do foco fica 5 px para fora do link (3 px de borda e 2 de afastamento) |
| O endereço antigo redireciona pelo `loader` com o `replace`, e não com um `<Navigate>` | O `loader` roda antes da checagem da sessão e antes de baixar o painel; o `replace` troca o endereço no histórico, e o "Voltar" não volta ao redirecionamento. E dá para testar sem navegador: os testes rodam no Node, sem DOM |
| A tabela de rotas num arquivo à parte (`rotas.tsx`) | O `createBrowserRouter` precisa do `window` assim que o arquivo carrega. Com as rotas separadas, o `rotas.test.ts` usa o `createMemoryRouter` com a mesma tabela que o site usa |
| Um teste que abre cada item do menu e confere a permissão da página | O menu esconde o item, e a rota barra a página: as duas listas de permissões precisam ser iguais, e nada ligava uma à outra. Item novo dos tickets 15, 16 e 23 entra no teste sozinho |
| Cada página nova pede só a sua permissão (`categorias:gerenciar` ou `turnos:gerenciar`) | A página juntada pedia uma das duas. Hoje só o Super Admin tem alguma delas, então nenhum perfil ganhou ou perdeu acesso |
| O botão de criar no topo da página, e a lista sem título de bloco | O título da página já diz o que é a lista. Usuários, Setores e Telas de TV já põem o "Novo..." no mesmo lugar |
| A descrição de Categorias explica para que elas servem (cada pergunta tem a sua, e os indicadores comparam os setores por elas); a de Turnos guarda o aviso dos horários provisórios | Sem a outra metade da página ao lado, cada uma precisa se explicar sozinha. Os horários dos turnos continuam os provisórios do seed da API |
| O botão do usuário encolhe no cabeçalho | Corrige o defeito do celular com o texto em 130%. Sem isso, a Ajuda do menu do celular ficava fora da tela, o que o critério da rolagem não permite |
| O foco volta ao botão que abriu o formulário | A revisão da `web-design-guidelines` pede foco visível e navegação completa pelo teclado. Os formulários abrem pelo estado da página, sem o `DialogTrigger`, e o Radix só sabe devolver o foco ao gatilho dele. A correção ficou no componente comum, e não em cada página |

## Ferramentas e skills usadas

- Claude Code, com o painel de navegador do app e o Playwright (os prints e os toques do celular).
- A API da `develop` (cf90c1a), com o banco de desenvolvimento e os dados de demonstração. Ela rodou de uma cópia à parte: o repositório da API na máquina estava noutra branch, com trabalho em andamento que não podia ser mexido.
- A skill `web-design-guidelines`, com as regras baixadas de novo no dia. O que ela apontou nos arquivos desta entrega:

  | Regra | O que foi feito |
  | --- | --- |
  | Textos longos precisam quebrar ou cortar | Os nomes das categorias e dos turnos quebram a linha (`wrap-break-word`); o nome no cabeçalho é cortado com reticências (`min-w-0` e `shrink`) |
  | Foco visível e navegação pelo teclado | O foco volta ao botão que abriu o formulário. A folga da rolagem deixa o contorno do foco inteiro |
  | `overscroll-behavior: contain` em gavetas e rolagens | A rolagem do menu usa `overscroll-contain`: no fim da lista, a página não rola junto |
  | "Title Case" nos títulos e botões | Não se aplica: em português, só a primeira letra é maiúscula, como no resto do sistema |
  | Ação destrutiva pede confirmação | "Desativar" uma categoria continua sem confirmação, como antes: nada se apaga, e "Ativar" desfaz com um toque |

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` sem erros.
  - Os testes são 177, em 24 arquivos; eram 161, em 23.
  - O `menu.test.ts` confere os grupos e os itens dos quatro perfis, o grupo vazio que some, a Ajuda no fim e sem título, e Categorias e Turnos separados, cada um com a sua permissão.
  - O `rotas.test.ts` confere as duas rotas novas, o redirecionamento de `/painel/cadastros` (com a troca no histórico), a permissão da página de cada item do menu e o endereço que não existe.
  - Os testes das rotas pegam o erro: com o redirecionamento trocado por um `<Navigate>` e a página de Turnos aceitando também `categorias:gerenciar`, três deles falharam. O arquivo foi restaurado de uma cópia.
- **No navegador**, com a API e os dados de demonstração, sem nada gravado no banco:
  - **Super Admin, em 1366×768:**
    - o menu com os três grupos e a Ajuda, sem rolagem horizontal e sem erro no console;
    - com o texto em 130%, os grupos rolam (637 px para 556 visíveis), e a Ajuda fica na tela, entre 690 e 747 px de 768;
    - a roda do mouse rola só o menu, e a página fica parada;
    - pelo teclado, o Tab do primeiro item até Telas de TV rola o menu até ele, com o contorno do foco inteiro;
    - `/painel/cadastros`, aberto direto, mostra Categorias, com o item marcado no menu, e o "Voltar" vai para a página de antes;
    - em Turnos, o Enter em "Novo turno" e no lápis abre o formulário com o foco no nome; o Esc e o "Cancelar" fecham e devolvem o foco ao botão;
    - a Ajuda mostra os grupos, com os títulos e os links novos.
  - **Super Admin, em 360×740:**
    - o menu do celular com os títulos, aberto e usado com toques;
    - Categorias sem rolagem horizontal;
    - com o texto em 130%, antes da correção do cabeçalho, a página tinha 405 px de largura, e a Ajuda saía da tela. Depois, 360 px, e a Ajuda termina em 719 px de 740;
    - com Telas de TV aberta, o menu do celular abre com esse item à vista.
  - **Gestora, em 360×740:** o menu só com Resultados (Indicadores e Respostas), Pesquisa (Setores e perguntas) e a Ajuda, sem o grupo Administração. `/painel/cadastros`, `/painel/categorias` e `/painel/turnos` mostram "Você não tem acesso a esta página".
- **Prints para o PR**, em `prints-ticket-14/`, ao lado dos repositórios (fora do Git): o menu em 1366×768, com o texto em 130% (no topo e rolado até o fim), Turnos em 130%, Categorias em 360×740 e o menu do celular em 100% e em 130%.

## O que mudou em relação ao plano

- **Rotas:** o plano do front tem `/painel/cadastros`, "Categorias e turnos". Agora são `/painel/categorias` e `/painel/turnos`, e o endereço antigo leva à primeira. O plano não foi editado, como nas rotas novas dos tickets anteriores: a mudança fica neste registro.
- **Permissões:** cada página pede só a sua permissão, no lugar de uma das duas. Nenhum perfil mudou de acesso.
- **Fora do ticket, por causa dele:** a correção do cabeçalho no celular e a volta do foco nos diálogos, que já existiam e apareceram na verificação; e a tabela de rotas num arquivo próprio, para os testes.

## Pendências e dúvidas

- **Revisão:** o PR entra na `develop` com a aprovação de outra pessoa do time. Depois do merge, a issue #28 é fechada à mão.
- **Prints do PR:** entram arrastados para o PR no GitHub, porque o `gh` não anexa imagens.
- **O nome no cabeçalho do celular com o texto em 130%** agora cabe, mas fica cortado em uma letra ("P…" e "S…"). O menu do usuário continua funcionando. Dá para dar mais espaço ao nome encolhendo o logo do cabeçalho primeiro; fica para um ticket de acabamento, se o time quiser.
- **Os próximos itens do menu:** as perguntas (ticket 15) entram em Pesquisa; o registro de ações (16) e as escalas (23), em Administração. O teste das rotas confere a permissão de cada um.
- **Fora do ticket, como ele diz:** os contadores no menu, como o número de pedidos de retorno novos, que precisariam de dado novo da API.

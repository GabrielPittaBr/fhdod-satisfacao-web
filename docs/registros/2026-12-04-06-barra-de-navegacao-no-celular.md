# Barra de navegação embaixo, no celular

04/12/2026 · Agente (Claude Code)

> Mudança sem ticket, pedida direto pelo time. No celular, o painel só se navegava pelo botão de menu no alto da tela, longe do polegar, e cada troca de página pedia dois toques. Agora o painel tem também uma barra embaixo, como a de um aplicativo: as páginas mais usadas ficam a um toque e, quando nem tudo cabe, o "Menu" abre o menu inteiro. O botão de menu do topo continua.

## O que foi feito

- **`src/components/layout/menu.ts`:** o `barraDoCelular(permissoes)`, que monta a barra a partir dos mesmos itens do menu (`gruposDoMenu`). A barra tem quatro lugares (`LUGARES_NA_BARRA`). Quando todos os itens que a pessoa pode abrir cabem, vão todos, e a barra fica sem o "Menu"; quando não cabem, os três primeiros, na ordem do menu, viram atalhos, e o quarto lugar é o "Menu". O item ganhou o `rotuloCurto`, o nome na barra quando o do menu não cabe: "Retornos" (Pedidos de retorno) e "Registro" (Registro de ações).
- **`src/components/layout/PainelLayout.tsx`:** a `BarraDoCelular`, fixa embaixo, abaixo de `lg` (onde o menu lateral some). Cada lugar tem o ícone e o nome embaixo; a página atual fica em verde-petróleo, com o fundo claro em volta do ícone, e o `aria-current="page"` do `NavLink`. O "Menu" abre a mesma gaveta de antes, com o menu inteiro, e fica marcado quando a página aberta é uma das que só ele mostra (Setores, para o Super Admin, por exemplo). A gaveta virou a `GavetaDoMenu`, que o botão de menu do topo e o "Menu" da barra usam, cada um com a sua. O `main` ganhou a folga da barra embaixo (`pb-24`, em rem, que cresce com o texto), para o fim da página não ficar atrás dela; no computador e na impressão, a folga volta ao que era.
- **Ajuda (`AjudaPage.tsx`):** o texto de "O menu do painel" dizia que, no celular, o menu ficava "no botão de menu, no alto da tela". Agora fala da barra embaixo e dos dois jeitos de abrir o menu inteiro: o "Menu" da barra, para quem o tem, e o botão de menu, no alto.
- **Testes** (`menu.test.ts`): a barra de cada perfil (o Super Admin e o Gestor com três atalhos e o "Menu"; a Ouvidoria e o Visualizador com tudo na barra e sem o "Menu"); para cada perfil, os atalhos e o que fica no "Menu" são, juntos, o menu inteiro, sem repetir e sem passar de quatro lugares; e o nome de cada item na barra tem até 11 letras.
- **`AGENTS.md`:** a regra da barra, em "Menu do painel".

| Perfil | Barra |
| --- | --- |
| Super Admin | Indicadores, Respostas, Retornos, Menu |
| Gestor | Indicadores, Respostas, Perguntas, Menu |
| Ouvidoria | Indicadores, Respostas, Retornos, Ajuda |
| Visualizador | Indicadores, Ajuda |

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passaram.
- No painel de navegador do Claude Code, com a API da `develop` e os dados de demonstração:
  - **360×740, Super Admin:** o botão de menu no topo e a barra com Indicadores, Respostas, Retornos e Menu; os dois abrem a gaveta, e, ao fechar, o foco volta ao botão que a abriu. Nos quatro tamanhos do texto (90%, 100%, 115% e 130%), todos os nomes cabem no próprio lugar, sem rolagem horizontal da página. Rolando até o fim do dashboard em 130%, o último bloco termina 33 px acima da barra. O "Menu" abre a gaveta, "Setores" leva à página e fecha a gaveta, e o "Menu" fica marcado.
  - **360×740, Ouvidoria:** Indicadores, Respostas, Retornos e Ajuda, sem o "Menu"; em Pedidos de retorno, "Retornos" marcado. Pelo teclado, o Tab passa pelos atalhos, com o contorno do foco inteiro também no último, na beira da tela.
  - **768×1024:** a barra no meio da tela, com no máximo 32 rem de largura, e o botão do VLibras à direita, sem cobrir a barra.
  - **1366×768:** sem a barra, com o menu lateral e a folga do `main` como antes.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| Barra embaixo, além do botão de menu no topo | No celular, a parte de baixo da tela é a que o polegar alcança. As páginas que a gestão e a Ouvidoria mais abrem (Indicadores, Respostas e Pedidos de retorno) ficam a um toque, em vez de dois, e sempre à vista, mostrando em que página a pessoa está |
| O botão de menu do topo continua | Pedido do time: é onde quem já usa o painel no celular procura o menu, e ele também abre o menu inteiro para a Ouvidoria e o Visualizador, que não têm o "Menu" na barra. Ele tinha saído no PR #58, a primeira versão da barra, por abrir a mesma gaveta que o "Menu", e voltou no PR seguinte |
| Uma gaveta para cada botão (`GavetaDoMenu`) | Com uma gaveta só e dois botões, o Radix devolve o foco a um botão só ao fechar. Cada botão com a sua, o foco volta a quem a abriu, como pede a regra dos diálogos no `AGENTS.md`. Só uma fica aberta por vez |
| Quatro lugares | Com cinco, cada lugar teria 72 px em 360 px de largura, e os nomes não caberiam com o texto em 130%. Com quatro, cabem nos quatro tamanhos, que o menu "Acessibilidade" oferece no painel |
| Os atalhos são os primeiros itens do menu, pela lista de permissões | É a mesma regra do menu (`gruposDoMenu`), nunca o nome do perfil. O menu já começa pelos Resultados, o que mais se abre; para o Gestor, que não vê os Pedidos de retorno, o terceiro atalho é Perguntas. Perfil novo ou permissão nova na API mudam a barra sozinhos |
| Sem o "Menu" quando tudo cabe | Para a Ouvidoria e o Visualizador, o "Menu" abriria uma gaveta com as mesmas páginas da barra. Sem ele, a barra mostra tudo, Ajuda inclusive |
| O "Menu" marcado nas páginas que só ele mostra | Numa página fora dos atalhos (Setores, Usuários...), nenhum lugar ficaria marcado, e a barra não diria onde a pessoa está. É o que os aplicativos fazem com o "Mais" |
| Nome curto na barra (`rotuloCurto`), com até 11 letras | "Pedidos de retorno" não cabe num quarto da tela. "Retornos" mantém a palavra do nome inteiro, que continua no menu, no título da página e na Ajuda. Um teste confere o tamanho de todos os itens, para um item novo não estourar a barra |
| Cada coluna com no mínimo a largura do próprio nome | Em 130%, "Indicadores" mede 95 px, e um quarto de 360 px dá 88. Em vez de diminuir a letra que a pessoa escolheu, a coluna dele alarga um pouco, e as outras dividem o resto. Nos outros tamanhos, as quatro colunas são iguais |
| Contorno do foco para dentro do lugar | Os lugares encostam na beira da tela; com o contorno para fora, como no resto do sistema, metade dele sumiria no primeiro e no último |
| A gaveta do "Menu" continua abrindo da esquerda | É o mesmo menu, com os mesmos grupos e a mesma rolagem quando não cabe na altura da tela. Abrir de baixo pediria outro desenho do menu, sem ganho para quem usa |
| A barra também no tablet | Abaixo de `lg`, o menu lateral some, no tablet também. Com a barra em todos esses tamanhos, o painel tem um jeito só de navegar sem o menu lateral. No tablet, ela fica no meio, com até 32 rem, para os ícones não ficarem longe uns dos outros |

## Ferramentas e skills usadas

- Claude Code, lendo o `AGENTS.md`, o código do layout, do menu e da Ajuda e o mapa de permissões da API (`src/shared/constants/permissoes.ts`), para saber a barra de cada perfil.
- O painel de navegador do Claude Code, com a API da `develop` e os dados de demonstração, nas contas do Super Admin e da Ouvidoria.

## O que mudou em relação ao plano

- O plano do front (seção do painel) diz que, no celular e no tablet, o menu lateral "vira menu recolhível". Ele continua recolhível, na gaveta, pelo botão de menu do topo e agora também pelo "Menu" da barra de baixo, e as páginas mais usadas ficam na própria barra.

## Pendências e dúvidas

- A barra não usa a área segura do iPhone (`env(safe-area-inset-bottom)`): sem o `viewport-fit=cover` no `index.html`, o Safari não a informa e não desenha o site embaixo do indicador de início. Ligar o `viewport-fit` mexeria na pesquisa e no totem também; fica para quando o painel virar um aplicativo instalável, se virar.

# QR Code da pesquisa geral na TV Wall

03/12/2026 · Agente (Claude Code)

> Ticket [21](../tickets/21-qr-code-na-tv-wall.md), issue [#35](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/35). Só no front: o link geral (`/avaliar`) já existe, e a TV não precisa de nada novo da API.
>
> A TV da recepção é vista por muita gente que espera atendimento, mas não dizia como avaliar. Agora ela mostra, ao lado das visões, o QR Code da pesquisa geral, parado enquanto as visões giram.

## O que foi feito

- **O link geral numa função só** (`lib/links.ts`): `linkDaPesquisaGeral()` monta `${window.location.origin}/avaliar`, e `linkParaLer(link)` tira o `https://` da frente, para o endereço escrito. Setores (o link geral e o QR Code dele) e a folha impressa (`LinksDaPesquisa`) passaram a usar as duas, como a TV.
- **`QrDaPesquisaGeral`** (`features/tv-wall/components/`): um cartão branco, numa coluna fixa à direita, com o título "Avalie o seu atendimento", o QR Code (`QRCodeSVG` do qrcode.react, nível M, margem de 4 módulos, 30 rem), a frase "Aponte a câmera do celular" e o endereço escrito, sem o `https://`. As cores do cartão ficam no `globals.css` (`.tv-qr`): o azul-marinho do texto e o cinza do tema claro sobre o branco.
- **`TvPage`:** a tela virou duas colunas. À esquerda, o cabeçalho, as visões e o rodapé, como antes; à direita, o QR Code, fora do `key` que remonta e anima a visão a cada troca.
- **As visões, mais estreitas** (a coluna delas foi de 111 para 78 rem):
  - **NPS por setor:** colunas de 26 rem para o nome e 26 rem para os números, com o resto para a barra. O nome passou para 2,5 rem e perdeu o `line-clamp-2`: quebra em quantas linhas precisar. O "em N respostas" foi para 1,75 rem, e o espaço entre as linhas, para 1,25 rem.
  - **Destaques:** os três cartões com 2 rem de espaço entre eles e de margem interna, o rostinho em 8 rem e a categoria em 2,75 rem. Palavra maior que o cartão quebra dentro dele.
  - **Visão geral:** 4 rem entre o NPS e a média (eram 6), e o nível ("Muito bom") desce inteiro para a linha de baixo quando não cabe ao lado da nota.
- **Ajuda**, na seção da TV: o tópico "O QR Code da pesquisa", com o link para Setores (para quem pode abrir a página) e o aviso de que o código usa o endereço pelo qual a TV abriu o sistema.
- **README:** a linha da TV Wall na tabela das áreas, o QR Code em "Colocar a TV no ar" e o print da TV, trocado por um com o QR Code.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| O QR Code numa coluna à direita, como na proposta do ticket | As visões se leem da esquerda para a direita e terminam nos números; a coluna não corta nenhuma delas ao meio. Embaixo, o código teria de ser pequeno, porque a altura é o que falta numa TV 16:9 |
| O código com 30 rem, a margem de 4 módulos incluída | Um link como `https://pesquisa.fhdod.org.br/avaliar` dá 29 módulos (versão 3): a parte com os módulos fica com 23,5 rem, 35% dos 67 rem de altura que o `html.tv` dá numa TV 16:9, uns 22 cm numa TV de 50". Com um link mais longo, o código ganha módulos e essa parte cresce dentro dos mesmos 30 rem. Em rem, o código cresce junto com a TV |
| Nível M de correção, e não o L, que é o padrão do qrcode.react | Aguenta reflexo da tela e um canto escondido, com o código ainda de poucos módulos, e módulos maiores o celular lê de mais longe |
| O cartão branco, com o texto nas cores do tema claro | O critério pede módulos escuros sobre branco: QR Code claro sobre o fundo escuro falha em muitos leitores. O texto usa o azul-marinho (`#12303F`) e o cinza (`#47606E`, 6,6:1 sobre o branco) do sistema, sem cor nova |
| A coluna fica fora do `key` da visão | A troca remonta e anima só o que está dentro do `key`. O cartão continua no mesmo nó: não pisca, não se mexe e não anima na troca |
| As colunas do NPS por setor com largura fixa, a mesma em todas as partes | A escala da barra já era a mesma em todas as partes, para as barras serem comparáveis. Com as colunas pelo conteúdo, a barra de cada parte teria outro comprimento |
| O nome do setor em 2,5 rem (era 2,75), sem o `line-clamp-2` | O critério proíbe cortar o nome. Em 2,5 rem e 26 rem, "Pronto Atendimento" cabe numa linha, e sete nomes de duas linhas ainda cabem na altura. Em 2,75 rem, sete nomes de duas linhas passariam da altura da tela |
| Os números do setor com o espaço de "−100 em 1.234 respostas" | O pior caso de quatro dígitos cabe sem quebrar, e o NPS continua com o número de respostas ao lado |
| A categoria dos destaques em 2,75 rem (era 3,25) | Na largura nova, "Enfermagem" passava da borda do cartão em 3,25 rem. Em 2,75 rem, as sete categorias iniciais do seed e palavras como "Infraestrutura" cabem |
| `wrap-break-word` nos nomes e nos cartões, sem `hyphens: auto` | Uma palavra maior que a coluna quebra dentro dela, em vez de passar por cima da coluna vizinha. O `hyphens: auto` hifenizaria também palavras que caberiam inteiras na linha de baixo, o que atrapalha a leitura de longe |
| Os textos novos falam com o paciente; os das visões ficam como estão | O critério vale para o que o ticket põe na TV: "Avalie o seu atendimento" e "Aponte a câmera do celular", sem siglas nem "NPS". O ticket diz que as visões continuam as mesmas, então "NPS por setor" e "Detratores" ficaram |
| O endereço escrito pelo `linkParaLer`, o mesmo da folha impressa | Uma regra só para o endereço que se lê: o da TV e o do cartaz não ficam diferentes |

## Ferramentas e skills usadas

- Claude Code, com o Playwright: as medidas de cada visão, a troca das visões com o relógio do navegador adiantado (`page.clock`) e os prints em tamanho exato.
- A API da `develop`, num banco descartável (`satisfacao_e2e`, no container de testes), com os dados de demonstração e a tela `demo-recepcao-fhdod`.
- **Um caso extremo, simulado só no navegador:** o Playwright trocou a resposta do `GET /tv/indicadores`, sem mudar código nem banco, por 9 setores de nomes longos ("Unidade de Terapia Intensiva Neonatal", "Ambulatório de Especialidades Médicas", "Otorrinolaringologia"...), NPS de +100 a −100, "1.234 respostas", a média 4,6 (Muito bom) e destaques com "Infraestrutura" e "Atendimento da recepção".
- A skill `web-design-guidelines`, com as regras baixadas de novo no dia. O que ela apontou nos arquivos desta entrega:

  | Regra | O que foi feito |
  | --- | --- |
  | Títulos em ordem (`<h1>` a `<h6>`) | O título do cartão ("Avalie o seu atendimento") virou `<h2>`, abaixo do `<h1>` da visão, e dá nome ao `<aside>` |
  | Identificadores com `translate="no"` | O endereço escrito fica fora da tradução automática do navegador, como o link de Setores |
  | "Title Case" nos títulos | Não se aplica: em português, só a primeira letra é maiúscula, como no resto do sistema |
  | Foco, hover, toque e teclado | Não se aplicam à TV, em que ninguém interage (regra do `AGENTS.md`) |

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` sem erros. Os testes são 204, em 27 arquivos; 8 deles são novos:
  - `lib/links.test.ts`: o `/avaliar` sobre o endereço do site e sobre outro endereço, e o endereço sem o `https://` e sem o `http://`;
  - `tv-wall/components/QrDaPesquisaGeral.test.tsx`: o QR Code da TV recebe o link da pesquisa geral, o mesmo de Setores, com a margem de 4 módulos, os módulos pretos sobre o fundo branco, o endereço escrito sem o `https://` e nenhum "NPS".
  - Os testes pegam o erro: com o QR Code apontando para `/s/recepcao` e com o link inteiro escrito embaixo, um teste falhou em cada caso. O arquivo foi restaurado de uma cópia.
- **Na TV, em 1920×1080 e em 3840×2160** (`/tv#demo-recepcao-fhdod`, o rem do `html.tv` com 16,09 px e 32,18 px):
  - o QR Code no mesmo lugar e do mesmo tamanho nas três visões e nas duas partes do NPS por setor do caso extremo (30 rem, a 85,3 rem da esquerda e 17,1 rem do topo), com a parte dos módulos em 35% da altura da tela;
  - um script mediu cada elemento das visões: nenhum passa da coluna nem da altura das visões, nenhum texto é mais largo que a própria caixa e não há `line-clamp` nem reticências. Antes do ajuste, com a coluna mais estreita, a barra do NPS por setor tinha 7 rem e "Enfermagem" passava da borda do cartão; depois, a barra tem 22,3 rem;
  - **o caso extremo**, nos dois tamanhos: as duas partes do NPS por setor, com nomes de duas e três linhas, cabem na altura; os destaques não quebram nenhuma palavra no meio;
  - **a troca animada**, sem o "reduzir movimento": durante a saída e a entrada das visões (5 e 11 animações), o cartão do QR Code continuou o mesmo nó, sem nenhuma animação, no mesmo lugar e opaco.
- **No painel, como Super Admin:** em Setores, o link geral continua `http://localhost:5173/avaliar`, e a folha impressa, `localhost:5173/avaliar`. A seção da TV na Ajuda, em 1366×768 e 360×740, mostra o tópico novo com o link para Setores, sem rolagem horizontal.
- **O que não foi verificado:** um celular de verdade lendo o QR Code na tela a 2 metros. O agente não tem celular nem TV, e o código também não foi decodificado na máquina: o navegador do teste não tem leitor de QR Code, e instalar um seria um download. O teste garante que o código recebe o link da pesquisa geral; a leitura fica para o time (ver "Pendências").
- **Prints para o PR**, em `prints-ticket-21/`, ao lado dos repositórios (fora do Git): as três visões em 1920×1080 e em 3840×2160, o caso extremo em 1920×1080 e a seção da Ajuda em 1366×768 e 360×740.

## O que mudou em relação ao plano

- **O critério do celular ficou pela metade:** os dois tamanhos foram conferidos, o celular a 2 metros não. O ticket vai para `done` com esse critério desmarcado, como pede o `AGENTS.md` para o critério que não dá para cumprir como está escrito. Quem revisar faz o teste (ver "Pendências") e marca o critério.
- **Tamanhos das visões:** as visões mostram o mesmo de antes, mas o nome do setor, a categoria dos destaques e o número de respostas do setor ficaram um pouco menores, para caberem sem cortar.
- **Fora do ticket, por causa dele:** o link geral e o endereço sem o `https://` saíram de Setores e da folha impressa para o `lib/links.ts`, sem mudar o que as duas mostram.
- A branch foi atualizada com a `develop` depois que o PR #40 (ticket 15) entrou, porque ele levou a folha impressa para o `LinksDaPesquisa.tsx`.

## Pendências e dúvidas

- **O teste com o celular a 2 metros.** Aberta por `localhost`, a TV gera um QR Code de `localhost`, que o celular não abre. Para testar na máquina: `pnpm dev --host`, a TV aberta pelo IP da máquina na rede (`http://<ip>:5173/tv#demo-recepcao-fhdod`) e o celular na mesma rede Wi-Fi. Na TV de verdade, o mesmo vale para o endereço do hospital.
- **O endereço da TV:** o QR Code usa o endereço pelo qual a TV abriu o sistema. Se a TI abrir a TV por um endereço interno da rede, o código leva a um lugar que o celular do paciente não abre. O aviso está na Ajuda e no README.
- **Nomes muito longos:** um nome de setor com mais de uns 30 caracteres pode ocupar três linhas. Com vários assim na mesma parte do NPS por setor, a lista passaria da altura da tela. A API aceita nomes de até 100 caracteres; os setores de hoje são curtos.
- **Telas que não são 16:9:** numa tela 4:3, o QR Code tem a mesma largura, mas fica com menos de um terço da altura. As TVs da recepção são 16:9.
- **Revisão:** o PR entra na `develop` com a aprovação de outra pessoa do time. Depois do merge, a issue #35 é fechada à mão.
- **PR #41 (ticket 16):** os dois mexem no README e na `AjudaPage.tsx`, em trechos diferentes. Quem entrar depois confere.
- **Prints do PR:** entram arrastados para o PR no GitHub, porque o `gh` não anexa imagens.

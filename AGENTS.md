# AGENTS.md — como trabalhar no front

Este arquivo vale para qualquer pessoa ou agente que mexa no `fhdod-satisfacao-web`, o front-end do Sistema de Satisfação Hospitalar da FHDOD: a pesquisa do paciente (celular, tablet e totem), o painel da gestão e a TV Wall. Leia antes de começar qualquer tarefa. Todos os tickets seguem o que está escrito aqui.

- **Regras de negócio:** o [Plano de Desenvolvimento](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/blob/develop/docs/Plano%20de%20Desenvolvimento%20-%20FHDOD.md) é a fonte. Ele fica no repositório da API, em `../fhdod-satisfacao-api/docs/`, com os dois repositórios clonados lado a lado na mesma pasta.
- **Telas e interface:** o [plano do front](docs/plano-frontend.md) e os [registros](docs/registros/). Se o plano do front e o Plano de Desenvolvimento discordarem numa regra de negócio, vale o Plano de Desenvolvimento. O plano do front foi escrito antes da API: o que ele deixou de fora (tipos gerados, Docker, Caddy e a ligação com a API) chega pelos tickets.
- **O que fazer:** os tickets de [`docs/tickets/`](docs/tickets/).
- **Como trabalhar:** este arquivo. O `CLAUDE.md` manda o Claude Code lê-lo antes de mudar o código; para só publicar o sistema, basta o README da API, em "Publicação".

## Sem coautoria nem assinatura

**Commits e pull requests não levam coautoria nem assinatura de ferramenta.** Nenhum commit tem a linha `Co-Authored-By` de um agente, e nenhuma descrição de PR tem "Generated with Claude Code", link de sessão ou qualquer marca de ferramenta de IA. Vale para pessoas e agentes, mesmo quando a ferramenta sugerir o contrário.

O `.claude/settings.json`, versionado no repositório, já desliga isso no Claude Code para o time todo (`attribution` vazio e `includeCoAuthoredBy: false`). Quem usar outra ferramenta apaga essas linhas à mão antes de commitar ou abrir o PR. O commitlint, no hook `commit-msg`, recusa mensagens com a coautoria ou a assinatura do Claude.

## Fluxo de branches

O mesmo da API:

| Branch | Para quê | Quem escreve nela |
| --- | --- | --- |
| `develop` | Base de todo o trabalho; reúne o que já foi revisado | Só merge de branch de tarefa, por PR |
| `main` | Só versões estáveis, prontas para o hospital | Só merge da `develop`, com tag de versão |
| `<tipo>/<NN>-<assunto>` | Uma tarefa (um ticket) | Quem pegou o ticket |

- **Uma branch por tarefa**, curta, criada a partir da `develop` atualizada.
- **Nome:** prefixo do tipo, número do ticket com dois dígitos e um resumo em kebab-case, sem acentos. Exemplo: `feat/05-login-e-sessao-reais`.
- **Prefixos:** `feat/`, `fix/`, `docs/`, `chore/`, `style/`, `refactor/`, `test/` e `ci/`, os mesmos tipos dos commits.
- **Terminou a tarefa:** a branch volta para a `develop` por pull request, com o CI verde e a aprovação de outra pessoa do time. Use merge commit, sem squash, como no histórico atual.
- **Versão estável:** a `main` recebe a `develop` e ganha uma tag de versão (`v0.1.0`, `v0.2.0`...). O que vai para o hospital sai sempre da `main`.
- **Ninguém commita direto na `develop` nem na `main`.**

```bash
git switch develop
git pull
git switch -c feat/05-login-e-sessao-reais
# ... commits ...
git push -u origin feat/05-login-e-sessao-reais
gh pr create --base develop
```

O PR é pequeno e diz o que mudou, como testar e qual é o ticket. Se a tarefa muda uma tela, o PR leva prints no celular e no computador. Atenção à base: o padrão do GitHub é a `main`, e o PR de uma tarefa vai sempre para a `develop`.

Os merges antigos do histórico (`feat/painel`, `feat/tv-wall`...) são de antes dos tickets, por isso as branches não têm número. Daqui em diante, toda branch leva o número do ticket.

## Padrão de commits

O mesmo da API: [Conventional Commits](https://www.conventionalcommits.org/pt-br/), `tipo(escopo): descrição`.

- **Tipo em inglês:** `feat` (funcionalidade), `fix` (correção), `docs` (documentação), `chore` (configuração e manutenção), `style` (formatação, sem mudar comportamento), `refactor` (reorganização, sem mudar comportamento), `test` (testes) e `ci` (pipeline).
- **Escopo:** o assunto afetado, com o mesmo nome da pasta em `src/features/` (`auth`, `pesquisa`, `dashboard`, `respostas`, `contatos`, `setores`, `perguntas`, `cadastros`, `usuarios`, `tv-wall`, `auditoria`, `escalas`, `configuracoes`, `ajuda`). Mudanças fora das features usam a área (`api` para `src/lib/api/`, `ui`, `totem`, `tickets`, `registros`); mudanças que tocam o projeto inteiro ficam sem escopo.
- **Descrição em português**, curta, começando com letra minúscula e sem ponto final. Se o porquê não for óbvio, explique no corpo do commit.

| Exemplo | Quando |
| --- | --- |
| `feat(pesquisa): escala de rostinhos` | Funcionalidade nova numa feature |
| `fix(auth): renovar o token só uma vez` | Correção |
| `test(api): erro sem corpo vira o erro padrão` | Testes |
| `docs(tickets): divide a ligação com a API em 10 tickets` | Documentação de uma área |
| `chore: configuração do Claude Code sem coautoria` | Configuração do projeto inteiro |
| `ci: lint, tipos, testes e build no GitHub Actions` | Pipeline |

## Tickets

- Ficam em `docs/tickets/`, **um por arquivo** (`NN-assunto.md`), e são **espelhados como issues no GitHub** com o mesmo número: o ticket `05` é a issue #5 deste repositório.
- Cada ticket diz o que construir, por quem está bloqueado, o status e os critérios de aceite.
- **Só se pega um ticket cujos bloqueios já estão feitos** (status `done`). A numeração segue a ordem dos bloqueios.
- Tickets `ready-for-human` precisam de alguém do time (acesso a servidor, domínio, conversa com o hospital). Um agente não os pega sozinho; ajuda só se alguém pedir.

### Tickets que ligam uma área à API

**Um ticket do front que liga uma área à API só começa depois dos tickets da API de que ele depende.** O "Bloqueado por" desses tickets cita os da API pelo número e pelo nome (por exemplo, "API 03 — Contrato: Swagger, `openapi.json` e CI"), e cada um deles precisa estar `done` no repositório da API: com o status `done` no arquivo do ticket, na `develop` da API. Sem isso, o front ficaria desenhado contra um contrato que ainda não existe.

```bash
# Status do ticket 03 da API na develop de lá, com os dois repositórios lado a lado
git -C ../fhdod-satisfacao-api fetch origin
git -C ../fhdod-satisfacao-api grep -h "Status" origin/develop -- "docs/tickets/03-*.md"
```

Ao ligar uma área à API, **só o `api.ts` dela muda**: telas e hooks continuam iguais. Se a API devolve algo diferente do que a tela esperava, vale a API, e a diferença fica no registro e no PR.

### Status

| Status | Quando | No arquivo | No GitHub |
| --- | --- | --- | --- |
| `ready-for-agent` | Pronto para pegar | `**Status:** ready-for-agent` | Etiqueta `ready-for-agent` |
| `in-progress` | Alguém começou | `**Status:** in-progress` | Etiqueta `in-progress` no lugar de `ready-for-agent` |
| `done` | A branch entrou na `develop` | `**Status:** done`, com os critérios marcados `[x]` | Issue fechada |

**Ao começar:** crie a branch e troque a etiqueta da issue, para o time saber que o ticket tem dono.

```bash
gh issue edit 5 --remove-label ready-for-agent --add-label in-progress
```

**Ao terminar:** o último commit da branch marca os critérios atendidos e passa o status do arquivo para `done`. Quando o PR entra na `develop`, a issue é fechada **à mão**: o GitHub só fecha sozinho uma issue citada com `Closes #5` quando o PR entra na branch padrão, que hoje é a `main`. Se a `develop` virar a branch padrão, o `Closes #5` na descrição do PR passa a bastar.

```bash
gh issue close 5 --comment "Entrou na develop pelo PR #NN."
```

Se um critério não puder ser cumprido como está escrito, não o pule em silêncio: explique no registro da entrega, em "O que mudou em relação ao plano", e no PR.

## Definição de pronto

Uma tarefa do front só está pronta quando:

- [ ] **a tela funciona no celular e no computador**: testada pelo menos em 360×740 e em 1366×768, sem rolagem horizontal da página, com toque, mouse e teclado. O totem e a TV também são testados nos tamanhos deles (seção 11 do plano do front) quando a tarefa mexe neles;
- [ ] **os tipos da API vêm do contrato gerado**: `src/lib/api/schema.d.ts`, criado por `pnpm api:tipos` a partir do `openapi.json` da API, nunca escrito nem editado à mão. Todas as áreas ligadas à API usam os tipos gerados, que o `src/lib/api/tipos.ts` só renomeia, sem nenhum tipo da API escrito à mão;
- [ ] **`pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam** na máquina e no CI, incluindo os testes da regra nova;
- [ ] a entrega está **registrada em `docs/registros/`**;
- [ ] os critérios de aceite do ticket estão marcados e o status está `done`;
- [ ] outra pessoa do time revisou e aprovou o PR.

O CI roda os quatro comandos em todo pull request e em cada push na `develop` e na `main`. Rode-os na máquina antes de abrir o PR, para o CI não ser o primeiro a acusar.

### Registro da entrega

Cada entrega ganha um arquivo em `docs/registros/`, no formato que o plano do front criou e a API copiou: `AAAA-MM-DD-NN-assunto.md`, em que `NN` é a ordem do registro naquele dia. O registro traz:

1. título, data, autor (pessoa ou agente) e o link do ticket;
2. **O que foi feito**;
3. **Decisões e por quê**, numa tabela, citando a persona, a regra do plano ou a necessidade por trás de cada uma;
4. **Ferramentas e skills usadas**;
5. **O que mudou em relação ao plano**;
6. **Pendências e dúvidas**.

Quando a entrega mexe em telas, entra também **Como foi verificado**: os fluxos e os tamanhos de tela testados, como no registro de 11/11. O registro conta pontos na atividade ("Registro do processo e justificativas"), então as justificativas precisam ser claras.

## Regras que já valem no front

### Só a camada de chamadas conversa com a API

```text
componente → hook (TanStack Query) → features/<assunto>/api.ts → cliente HTTP → API
```

- **Só o `api.ts` de cada assunto conversa com a API.** Componentes, páginas e hooks nunca chamam `fetch` nem o cliente HTTP diretamente.
- Cada função do `api.ts` corresponde a um endpoint do contrato: `buscarPesquisa(slug)` ↔ `GET /publico/setores/:slug/pesquisa`.
- O `api.ts` chama a API pelo cliente de `src/lib/api/cliente.ts` (openapi-fetch, tipado pelo `schema.d.ts`), sempre dentro de `pedir(...)`: ele devolve o corpo do sucesso ou lança o `ErroApi`. Os endereços são os do contrato, com o `/api/v1` na frente, e vão ao mesmo domínio do site.
- As chamadas do painel usam `pedirComToken(...)` (`src/features/auth/api.ts`) no lugar do `pedir`: ele põe o token de acesso no `Authorization` e, num 401, renova a sessão uma única vez e repete a chamada. Se a renovação falha, a sessão acaba e o painel volta para o login. As renovações da aba saem uma de cada vez, porque a API troca o refresh a cada uso. Os `api.ts` dos cadastros (`setores`, `cadastros`, `perguntas` e `usuarios`) mostram o uso.
- As rotas que devolvem um arquivo (as exportações e o modelo da planilha de escala) vão com `parseAs: 'blob'` pelo `pedirArquivoComToken(...)`, que devolve o arquivo e o nome que a API mandou no `Content-Disposition`; o erro antes do arquivo chega em JSON e vira o `ErroApi` de sempre. A página só salva o arquivo, com o `baixar` de `src/lib/baixar.ts`.
- A rota que recebe um arquivo (a planilha das escalas) também passa pelo `pedirComToken`: o arquivo vai no corpo como veio, com o tipo dele no `Content-Type` e um `bodySerializer` que devolve o próprio arquivo, porque o openapi-fetch mandaria JSON. Num 401, a chamada repetida manda o arquivo inteiro de novo (`src/features/escalas/api.ts`).
- A tela da TV é a exceção: não tem login e manda o token da tela no cabeçalho `X-Tv-Token`, pelo `pedir`, sem a sessão do painel. O token vem da ativação pelo código de 6 números (`ativarTela`, `POST /tv/ativacao`, também pelo `pedir`) ou do link `/tv#<token>`. Nela, o 401 quer dizer que a tela foi desativada, excluída ou passou para outra TV com um código novo, não que a sessão acabou (`src/features/tv-wall/api.ts`).
- As rotas do convite (`conferirConvite` e `aceitarConvite`, em `src/features/auth/api.ts`) também vão pelo `pedir`, sem a sessão do painel: quem as chama ainda não tem senha. O aceite abre a sessão como o login e esquece a que estava aberta na aba, com o cache.
- O corpo que uma rota recebe vem do contrato, com o `CorpoDe<'/api/v1/setores', 'post'>` de `src/lib/api/tipos.ts`, e os filtros da query string, com o `ConsultaDe<'/api/v1/respostas'>`, sem tipo escrito à mão. Os `api.ts` do dashboard, das respostas e dos contatos mostram o uso.
- Os testes de cada `api.ts` usam a API de mentira de `src/test/api-falsa.ts`: as rotas previstas, a resposta de cada uma e a conferência do método, do caminho, do corpo e da query string enviados. As rotas sem a sessão do painel, como a da TV, vão em `usarApiFalsa({ semSessao: [...] })`.
- Todas as leituras e envios passam pelo TanStack Query, para os estados de carregamento e erro existirem em toda tela.
- Erros chegam às telas como `ErroApi` (`src/lib/api/erro.ts`), com status, código, mensagem, detalhes e o `requestId` que a API mandou. Sem rede, o status é 0, com a mensagem de sem conexão. A tela mostra a mensagem da API, que já vem escrita para quem está na tela, e os erros de validação vão para o campo do formulário indicado em `detalhes` (`src/lib/salvar.ts`); a validação de um campo que não está na tela, num aviso ou numa consulta, aparece com a mensagem do campo (`mensagemGeral`, em `src/lib/api/erro.ts`). Depois de gravar, o `useSalvar` recarrega as listas afetadas também quando a gravação falha, para a tela não ficar com o que não foi gravado.

### O front nunca recalcula classificação, NPS nem permissão

- A **classificação** da resposta (NORMAL, BAIXA, BAIXISSIMA) e o **NPS** chegam prontos da API; o front só os exibe. Nada de decidir nota baixa num componente.
- Menus e rotas dependem da **lista de permissões** do `/auth/me` (`usePode`, em `src/stores/sessao.ts`), nunca do nome do perfil. Esconder um botão é só conforto: quem garante o acesso é a API. Única exceção: nos pedidos de retorno, revelar o telefone de qualquer pedido e liberar o de outra pessoa são do Super Admin na API, pelo perfil, e nenhuma permissão o separa da Ouvidoria; o `quemAtende` (`features/contatos/atendimento.ts`) e a seção deles na Ajuda leem o perfil só para isso.
- As permissões e os setores de cada perfil vêm só do `/auth/me`. A classificação e o NPS são calculados e testados só na API (`classificar-nota.ts` e `calcular-nps.ts`, em `src/shared/rules/` de lá); o front não tem cópia dessas regras, nem para testes.

### Nada da pesquisa fica salvo no navegador

- O estado da pesquisa vive no `useReducer` do `useFluxoPesquisa` (e, na pesquisa geral, no do `useFluxoPesquisaGeral`) e some ao reiniciar. **Nada da pesquisa vai para `localStorage`, `sessionStorage`, cookie ou URL**, nem as chaves de idempotência, nem o `id` e o token de cada avaliação: no totem, o próximo paciente não pode ver nada do anterior. O reinício apaga só a memória do aparelho; o que já foi gravado fica na API.
- O token de acesso do painel fica só em memória (Zustand); ao recarregar, a sessão volta pelo refresh, que fica no cookie HttpOnly da API: o front nunca o lê nem o guarda. Ao sair, ou quando a sessão acaba, o cache do TanStack Query é apagado, para quem entrar depois não ver os dados de quem saiu.
- O front não guarda nada no `localStorage` nem no `sessionStorage`, com **uma exceção: o acesso da TV** (ticket 31). O token que a ativação pelo código devolve fica no `localStorage`, numa chave só (`fhdod:tv-acesso`), lida e gravada só pelo `src/features/tv-wall/acesso.ts`. Sem ele, a TV pediria um código novo a cada manhã, e só o Super Admin gera códigos. O token só abre os números gerais que a TV já mostra na recepção, e o painel o cancela a qualquer momento, gerando outro código ou desativando a tela. Ele nunca vai para o endereço, a tela ou o `console`, e o navegador que não deixa gravar só faz a TV pedir o código de novo quando for fechada. Nada da pesquisa entra nessa exceção.
- O tamanho do texto escolhido em "Acessibilidade" fica só em memória (`src/stores/acessibilidade.ts`), como a sessão, e volta ao normal ao recarregar. Pelo mesmo motivo, a página nova abre no topo por um efeito no `Raiz.tsx`, e não pelo `ScrollRestoration` do React Router, que usa o `sessionStorage`.
- O único dado no navegador que não é do front é o do VLibras, serviço do governo: ele guarda no `localStorage` o estado da própria janela (aberta ou fechada, avatar e velocidade). Nada da pesquisa vai junto, por isso ele carrega também no totem (registro de 04/12, o 07).

### As decisões de interface dos registros continuam valendo

As decisões dos registros de 10/11 e 11/11 valem para toda tela nova ou alterada. Mudar uma delas pede um registro explicando o porquê.

- **Cores:** o vermelho da marca fica só no logo. Ações em verde-petróleo (`#0A6C6C`), texto em azul-marinho (`#12303F`), avisos em âmbar (`#6E4400` sobre `#FFF1CC`) e erros de formulário em ferrugem (`#A63D00`), nunca em vermelho. As cores do vermelho ao verde (`--nota-1` a `--nota-5`) aparecem só na escala de 1 a 5 e nos indicadores que a repetem. As cores ficam em `src/styles/globals.css`; não crie outras soltas nos componentes.
- **Rostinhos:** a escala de 1 a 5 usa as ilustrações coloridas do Microsoft Fluent Emoji de `src/assets/emojis/` (licença MIT), nunca ícones de linha (lucide `Smile`, `Frown`...) nem o emoji do sistema. Cada nível tem rosto, texto e cor (1 Muito ruim, 2 Ruim, 3 Regular, 4 Bom, 5 Muito bom), sempre na mesma direção, e o rótulo completo para leitor de tela ("4, Bom"). Os mesmos rostinhos aparecem no painel e na TV.
- **Acessibilidade:** contraste AA da WCAG em tudo, inclusive sobre as cores da escala. Na pesquisa, botões de no mínimo 48 px e texto de pelo menos 18 px, no tamanho Normal do texto. Navegação completa por teclado, com foco sempre visível, e rótulos para leitor de tela. Ao fechar um diálogo, o foco volta ao botão que o abriu (`useVoltaDoFoco`, em `lib/foco.ts`, que o `DialogoFormulario` de `components/crud.tsx` e o "Links e QR Code" usam), e o título dele não passa por baixo do X do canto. Respeito a `prefers-reduced-motion`. Contagens regressivas anunciadas ao leitor de tela uma vez só. O zoom do navegador só é bloqueado no totem.
- **Menu "Acessibilidade"** (`MenuAcessibilidade`), no topo do painel, da pesquisa (também no totem) e do login. Fica fora da TV. No totem, o tamanho escolhido multiplica a escala própria dele (`--escala-do-texto`, no `globals.css`) e volta ao Normal a cada reinício, para o próximo paciente.
  - **Tamanho do texto:** em quatro níveis (Pequeno 90%, Normal 100%, Grande 115% e Muito grande 130%), no `font-size` do `<html>` (`globals.css`), com a regra de cada nível testada contra a lista do `src/stores/acessibilidade.ts`. Tudo é em rem, então a página inteira cresce ou diminui junto. O Pequeno é o piso: abaixo de 90%, os textos de 12 px ficariam com menos de 11 px. Nele, os mínimos da pesquisa caem junto (botões de 43 px e texto de 16 px), por escolha da própria pessoa, e os botões continuam bem acima dos 24 px da WCAG AA. Bloco que precisa se rearrumar com o texto maior usa `@container` (que mede em rem), e não os breakpoints da tela, que não mudam. O que é desenhado em px, como os eixos dos gráficos, usa o `useEscalaDoTexto`.
  - **Libras:** pelo VLibras do governo federal (`src/lib/vlibras.ts`), aberto pelo menu ou pelo botão dele. No celular, o botão flutuante do VLibras fica escondido, porque cobriria as opções da pesquisa.
- **TV:** só o que se lê de longe e sem tocar. Nada de dica que aparece passando o mouse nem de texto cortado com reticências, porque na TV ninguém interage. Por isso a evolução por semana saiu da rotação (registro de 26/11, o 02). As visões ficam em `features/tv-wall/visoes.ts`, e a troca entre elas é curta (menos de 1,5 s) e respeita o "reduzir movimento".
  - **Pôr a TV no ar é digitar um código** (ticket 31): `/tv`, sem token e sem acesso guardado, abre a tela do código (`TelaDoCodigo`), feita para o controle remoto. As setas andam pelo teclado da tela, o OK aperta, e as teclas de número do controle digitam direto, também só pelo `keyCode` dos navegadores antigos (`teclado.ts`). Não há campo de texto, para o teclado do sistema da TV não abrir por cima. As regras da tela ficam num estado testado sem navegador (`codigo.ts`): no sexto número o código sai sozinho e a TV pede a tela cheia ainda dentro da tecla (`tela-cheia.ts`, com o prefixo `webkit` dos navegadores antigos); o código errado esvazia as casas, e sem internet os números ficam, com "Tentar de novo". O link `/tv#<token>` continua abrindo e vale mais que o acesso guardado, sem apagá-lo. Tela recusada: "Esta tela não está ativa", com "Digitar outro código", e a TV segue tentando, para voltar sozinha se a tela for ativada de novo.
  - **No painel**, "Nova tela" e "Gerar código" (só nas telas ativas) abrem a janela do código (`JanelaDoCodigo`): o endereço curto, sem o `https://` (`linkDaTv`, em `lib/links.ts`), o código em dois grupos de três e o prazo de Brasília, com "Copiar instruções" (`instrucoesDaTv`, em `features/tv-wall/instrucoes.ts`). O link com o token fica em "Prefere o link?", só na tela nova. A lista mostra o código pendente ("Código gerado, vale até 18:40"), e a exclusão deixa de ser o remédio para link perdido ou vazado: basta gerar outro código.
- **Menu do painel** (`MENU`, em `components/layout/menu.ts`): grupos com título, no computador e no celular. O `gruposDoMenu` tira os itens que a pessoa não pode abrir, e o grupo que fica vazio não aparece.

  | Grupo | Itens |
  | --- | --- |
  | Resultados | Indicadores, Respostas, Pedidos de retorno |
  | Pesquisa | Setores (`/painel/setores`), Perguntas (`/painel/perguntas`), Categorias (`/painel/categorias`), Turnos (`/painel/turnos`) |
  | Administração | Usuários, Escalas (`/painel/escalas`), Telas de TV, Registro de ações (`/painel/auditoria`), Configurações (`/painel/configuracoes`) |
  | Sem título, no fim | Ajuda |

  - Item novo entra no grupo do assunto dele, com a `descricao` que a Ajuda mostra, e a rota dele pede as mesmas permissões do item: o `src/app/rotas.test.ts` abre cada item do menu num roteador em memória e confere.
  - Cada lista do `<nav>` é rotulada pelo título do grupo (`aria-labelledby`). Os grupos rolam sozinhos quando não cabem na altura da tela, e a Ajuda fica sempre à vista, embaixo deles.
  - **No celular e no tablet** (abaixo de `lg`, onde o menu lateral some), além do botão de menu no topo, o painel tem a barra de baixo, como a de um aplicativo (`BarraDoCelular`, no `PainelLayout.tsx`). Os dois abrem a mesma gaveta com o menu inteiro (`GavetaDoMenu`), cada um com a sua, para o foco voltar ao botão que a abriu. A barra tem quatro lugares (`barraDoCelular`, em `menu.ts`): quando todos os itens que a pessoa pode abrir cabem, vão todos, sem o "Menu" (a Ouvidoria e o Visualizador); quando não cabem, os três primeiros, na ordem do menu, viram atalhos, e o quarto é o "Menu", que abre o menu inteiro e fica marcado nas páginas que só ele mostra. O nome de cada item na barra tem até 11 letras, o tamanho de "Indicadores", para quatro caberem em 360 px com o texto em 130%; o que passa disso ganha o `rotuloCurto` ("Retornos", "Registro"). O `main` do painel tem a folga da barra embaixo, para o fim da página não ficar atrás dela.
  - Categorias e turnos têm uma página cada (`features/cadastros/pages/`). O endereço de antes, `/painel/cadastros`, leva às categorias pelo `loader` da rota, com o `replace` do React Router: o "Voltar" não cai de novo nele.
  - Setores e perguntas também. Setores (`setores:gerenciar`) é do Super Admin: o cadastro, os QR Codes, o link geral e o do totem geral. Perguntas (`perguntas:gerenciar`) tem a escolha do setor no topo, e o setor escolhido fica no endereço (`/painel/perguntas?setor=3`, com o `setorDaPagina` de `features/perguntas/setor.ts`); sem ele, abre o primeiro setor do `GET /setores`. A escolha aparece sempre, porque a primeira opção é "Todos os setores (perguntas gerais)" (`?setor=gerais`, o setor `null` do `api.ts`): as perguntas que a pesquisa de todos os setores mostra depois das do setor. Só quem cuida de todos os setores (`sessao.todosSetores`) as muda; o Gestor as vê sem os botões, e a API recusa a mudança dele. No fim da lista das gerais fica a nota de 0 a 10 (`PerguntaNps`, de `GET` e `PUT /pergunta-nps`), a última pergunta de todos os setores: o Super Admin muda só o texto, e para os outros ela aparece bloqueada. Quem diz se a pessoa pode ver o setor é a API: o 403 vira o aviso de sem acesso. O "Links e QR Code" do setor (`features/setores/components/LinksDaPesquisa.tsx`) é o mesmo nas duas páginas. O endereço de antes, `/painel/setores/:id/perguntas`, leva a `/painel/perguntas?setor=:id` pelo `loader`, como o das categorias.
- **Ajuda do painel (`/painel/ajuda`):** o último item do menu, o único que não exige permissão (`menu.ts`, em `components/layout/`). Cada seção aparece pela lista de permissões de quem lê (`features/ajuda/secoes.ts`); o menu, a senha e o contato são de todos. A seção dos indicadores usa os mesmos textos do dashboard, e a da TV tem o passo a passo de colocar a tela no ar, pelo código de 6 números, que também aparece na janela do código, no "Como colocar na TV" de Telas de TV e no `docs/referencia.md`, sem versão antiga sobrando. Item novo no menu ganha a `descricao` que a Ajuda mostra.
- **Registro de ações (`/painel/auditoria`):** para quem tem `auditoria:ver` (o Super Admin e o Gestor), mostra o que o `GET /auditoria` devolve; quem decide o que cada um vê, e se o IP vem, é a API. Cada ação se lê como frase, com o dia e a hora de Brasília (`dataHoraDeBrasilia`, em `lib/format.ts`). Os nomes das ações e dos campos ficam em `lib/rotulos.ts`, tipados pelos enums do contrato: ação nova na API quebra o `pnpm typecheck` até ganhar nome. Os filtros moram no endereço, como os do dashboard (`features/auditoria/filtros.ts`).
- **Configurações (`/painel/configuracoes`):** para quem tem `configuracoes:gerenciar` (só o Super Admin), o que vale para o hospital inteiro (ticket 27). Uma seção por assunto, cada uma com o seu formulário e o seu "Salvar", que manda no `PATCH /configuracoes` só o que mudou. O valor, a faixa e o padrão de cada campo vêm do `GET /configuracoes` e montam a validação e o texto do campo (`totemSchema`, em `features/configuracoes/schemas.ts`): nenhum desses números fica no front. O `aplicarErroDaApi` recebe o nome da seção, para o 400 de `notas.npsLimiteBaixissima` cair no campo certo. As três seções vêm de uma leitura só (`ConfiguracoesPage`): "Totem" (ticket 27), "Notas" e "Textos" (ticket 28).
  - **Notas e Textos mexem nas avaliações:** cada seção abre com o aviso em destaque, antes de qualquer campo (`AvisoDeCuidado`, em `features/configuracoes/components/partes.tsx`): só mude com certeza do que está fazendo. Os textos são simples, sem nenhum termo técnico.
  - **Notas** (`FormularioDasNotas`): a baixa e a baixíssima da nota de 0 a 10 e das de 1 a 5, e até qual nota perguntar o motivo, escolhidas numa lista com a faixa da API ("até 6", "até 3 (Regular)"). Embaixo de cada escala, o "Como fica" diz as faixas em palavras enquanto a pessoa escolhe ("De 0 a 2, baixíssima; de 3 a 6, baixa; de 7 a 10, normal"), pelo `faixasEmPalavras` de `src/lib/limites.ts`. Isso descreve os limites; a classificação de cada avaliação continua vindo da API. A baixíssima tem de ficar abaixo da baixa, e o aviso aparece na hora, na baixíssima (`notasSchema`). Mudar um dos quatro limites pede a confirmação, com o antes e o depois de cada número e os efeitos (`mudancasEmPalavras` e `EFEITOS_DA_MUDANCA`, em `features/configuracoes/notas.ts`); mudar só o motivo, não.
  - **Textos** (`FormularioDosTextos`): o tamanho máximo do que o paciente escreve, em letras, a mesma palavra do contador da pesquisa.
  - Salvar as notas ou os textos recarrega as leituras que os mostram em outras telas (`LEITURAS_DOS_LIMITES`, em `features/configuracoes/api.ts`): a ajuda dos indicadores e a Ajuda da pesquisa com a prévia de Perguntas.
- **Convite de usuário (ticket 29):** a conta nova nasce sem senha. Em Usuários, "Criar usuário" e "Gerar novo convite" abrem a janela do convite (`features/usuarios/components/JanelaDoConvite.tsx`): a mensagem pronta para o WhatsApp, com o link sozinho na linha (`mensagemDoConvite`, em `features/usuarios/convite.ts`), e o código de 6 números, que nunca vai na mensagem. O token e o código só existem nessa janela; o selo da lista mostra a situação que a API manda (`seloDaSenha`). Quem recebe abre `/convite#<token>` (`features/auth/pages/ConvitePage.tsx`), rota pública e carregada sob demanda: o código primeiro, sem chamar a API ao abrir, e a senha depois, com os campos do primeiro acesso. Tudo fica na memória da página: recarregar volta ao código. A senha provisória continua só no "Redefinir senha".
  - **Card do link no WhatsApp (ticket 30):** o `/convite` é a única página com HTML próprio, o `convite.html`, segunda entrada do Vite com o mesmo `main.tsx`, só com outro `<head>`: o título, a descrição e as tags `og:` do card, com a imagem de `src/assets/card-do-convite.png`. O WhatsApp não roda o JavaScript, então o card vem pronto do servidor, e `<meta>` pelo React não adianta. O `og:url` e o `og:image` precisam do endereço completo: o plugin `cardDoConvite` (`scripts/card-do-convite.ts`) os completa no build com o `SITE_URL` (na imagem Docker, o `--build-arg` que o compose da API passa com o `CORS_ORIGIN`) ou, na Vercel, com o `VERCEL_PROJECT_PRODUCTION_URL`; sem nenhum dos dois, o build avisa e o card sai sem a imagem. O Caddy, o `vercel.json` e o `public/_redirects` servem o `convite.html` só em `/convite`, antes da regra do `index.html`: o paciente nunca vê esse card. O card é o mesmo para todos, sem nada da pessoa: o token fica depois do `#`. Arte nova troca o arquivo, e o hash do Vite muda o nome, para o WhatsApp não mostrar a antiga do cache. O `tests/card-do-convite.test.ts` faz o build e confere as tags.
- **Escalas (`/painel/escalas`):** para quem tem `escalas:gerenciar` (o Super Admin e o Gestor). A importação tem duas etapas e nunca muda nada sem avisar: o envio da planilha devolve a prévia (os plantões por setor e turno, os profissionais, as linhas com problema e os avisos), e só a confirmação grava. As mudanças nos turnos e nos setores são propostas da API, só para o Super Admin; a tela as mostra com a sugestão já escolhida e manda cada escolha pela chave dela (`features/escalas/escolhas.ts`), sem refazer conta nenhuma. As linhas com problema ficam de fora, e o resto pode ser confirmado, como a API decidiu. O detalhe da resposta mostra "Quem estava no plantão" (`features/respostas/components/QuemEstavaNoPlantao.tsx`): a avaliação é da equipe do plantão, nunca de um profissional sozinho, porque a pesquisa não pergunta quem atendeu.
- **Ajuda dos indicadores:** o "?" de cada bloco do dashboard (`Ajuda`, que abre com clique, toque ou teclado) e o guia "Como ler os indicadores" usam os textos de `src/features/dashboard/ajuda.ts`. Eles descrevem as contas da API. Mudou uma regra lá (NPS, nota baixa, ranking), mude o texto aqui. Os limites de nota baixa e baixíssima mudam em Configurações: a ajuda os lê do `GET /configuracoes/limites-de-nota` (`useAjudaDosIndicadores`, a mesma leitura no dashboard, no guia e na Ajuda do painel), diz que as avaliações antigas seguem os limites da época e, enquanto eles carregam ou se a busca falhar, explica a regra sem números. As faixas do NPS (promotor, neutro e detrator) são do método e continuam fixas.
- **Fonte:** Lexend, que tem o zero sem corte (importa na escala de 0 a 10).
- **Texto:** o paciente nunca vê termos internos ("NPS", "classificação baixa", "detrator"); frases curtas, tratando por "você", sem siglas. No painel, os números vêm explicados, e o NPS aparece sempre com o número de quem deu a nota de 0 a 10 ao lado ("em 206 notas de 0 a 10"; na lista por setor, só "em 26 notas").
- **Pesquisa:** o toque na nota de 0 a 10 seleciona e "Enviar avaliação" confirma. "Voltar" fica sempre à esquerda e "Pular", à direita. Elogio tem o mesmo destaque que reclamação. Na web (`/s/:setor` e `/avaliar`), o telefone para retorno é a última pergunta para todos; no totem, só na avaliação que a API classificou como baixa (`telefoneDepoisDoComentario`, em `fluxo.ts`).
- **Motivo da nota ruim:** na pergunta de rostinhos, a nota até o `motivo.ateNota` que a API manda abre "Quer contar o que não foi bom?" (`EtapaMotivo`), na mesma pergunta: a barra de progresso não anda, "Pular" e "Continuar" com a caixa vazia seguem sem motivo, e "Voltar" leva aos rostinhos. O limite de cada pergunta fica no estado do fluxo (`limitesDoMotivo`, em `fluxo.ts`), o texto também, e o motivo vai no item do envio. Outra nota baixa mantém o texto; uma acima do limite o apaga. Até qual nota perguntar e o tamanho dos textos mudam em Configurações. O Gestor não lê o `GET /configuracoes`: a prévia de Perguntas e a Ajuda da pesquisa os leem da pesquisa geral (`buscarLimitesDaPesquisa`, em `features/perguntas/api.ts`), e a prévia espera por eles, sem número fixo.
- **Cada resposta é gravada na hora** (ticket 24): a primeira resposta cria a avaliação (`POST /publico/setores/:slug/respostas`, sem a nota), as seguintes vão pelo `PUT` do item, "Pular" numa pergunta respondida manda o `DELETE`, e a nota de 0 a 10 conclui a avaliação. O toque avança na hora: a pessoa nunca espera a gravação. Quem decide a próxima gravação é o estado (`proximaGravacao`, em `gravacao.ts`), comparando o que está na tela com o que a API já confirmou, e o `useGravacao` as manda uma de cada vez, sempre com o valor atual, para uma resposta antiga nunca sobrescrever a nova. O motivo da nota ruim vai quando a pessoa continua, não a cada letra. Gravação que falha é tentada de novo (depois de 1 s e de 3 s) e volta no próximo toque ou quando a rede volta; na nota, tudo o que não gravou vai junto, pelo envio com tudo de uma vez, com a mesma chave (`montarConclusao`, em `fluxo.ts`). O paciente só vê erro se a nota não gravar. A API não troca o dia nem o turno de uma avaliação: se a pessoa volta e os troca depois de responder, a avaliação fica para trás, as respostas dela são apagadas, e outra nasce com outra chave. O reinício do totem para a fila (`parar`): nada da pesquisa anterior é enviado de novo.
- **Avaliação interrompida no painel:** a que parou antes da nota de 0 a 10 aparece em Respostas com o selo "Parou antes da nota de 0 a 10" (`SeloInterrompida`) e a nota vazia, e o filtro "Situação" a separa (`?situacao=interrompidas`). O detalhe diz até onde a pessoa foi. No dashboard, o NPS conta só quem deu a nota, e a média e as notas baixas contam todas as avaliações; o resumo diz quantas pararam antes da nota (`avaliacoes` menos `total`).
- **Sugestões de resposta:** frases prontas acima da caixa do motivo e da do comentário (`SugestoesDeResposta`), para a pessoa não precisar escrever. Tocar numa põe a frase no fim do texto (`colocarSugestao`, em `features/pesquisa/sugestoes.ts`), sem repetir a que já está na caixa e sem passar do limite de letras; a pessoa muda o texto antes de enviar, e o texto continua livre. As do motivo vêm em cada pergunta (`motivo.sugestoes`); as do comentário vêm no setor (`sugestoesDoComentario`), as mesmas em todos, e mudam com o tipo escolhido. Sem sugestões, a tela fica sem os botões. Nada delas vai para o navegador: o texto vive no estado da tela, como o resto da pesquisa.
  - O catálogo das frases é do front (`features/perguntas/sugestoes.ts`): curtas, na voz do paciente e sem marcar gênero ("Esperei muito tempo", e não "Fui mal atendido"), e passam pela revisão do time. A API guarda só as escolhidas, até 5 por lista, cada uma com até 80 caracteres, sem repetir.
  - No painel, as do motivo se escolhem no formulário da pergunta de rostinhos ("Sugerir motivos para a nota ruim", desligado por padrão), e as do comentário, no bloco "Comentário no fim da pesquisa" (`ComentarioNoFim`), embaixo das perguntas, um formulário por tipo. Elas valem para todos os setores (`GET` e `PUT /sugestoes-do-comentario`), e só quem cuida de todos os setores vê o "Editar". Os dois usam a `EscolhaDeSugestoes` (`features/perguntas/components/`): as frases do catálogo para marcar, uma frase própria e a contagem ("3 de 5"). A pesquisa mostra as frases na ordem em que foram marcadas.
- **Pesquisa geral (`/avaliar` e, no totem, `/totem`):** a abertura é a escolha dos setores (`EscolhaDosSetores`). A ordem dos toques numera os setores e é a ordem das perguntas; o mesmo número volta no selo acima de cada pergunta (`MarcadorDoSetor`), porque setores diferentes têm perguntas parecidas. Data, turno e a nota de 0 a 10 são perguntados uma vez, e a API grava uma avaliação por setor: a de cada setor nasce na primeira resposta dele, e a nota vai para todos de uma vez, pelo envio geral, com a `chaveDaPesquisaGeral` criada no começo (para a pesquisa contar uma vez no limite por IP). Um setor que sai da escolha tem as respostas apagadas da avaliação dele. Com mais de um setor, o comentário pergunta "Sobre qual setor?" (`SetorDoComentario`): o comentário e o telefone vão para a avaliação desse setor, a que vem marcada é a do primeiro setor que a API classificou como baixo. O estado fica em `fluxo-geral.ts`, que embrulha o redutor de `fluxo.ts`, e o comentário e o telefone, no `useComplemento`, o mesmo dos dois fluxos.
- **Totem (`/totem/:setor` e `/totem`):** o de um setor e o da pesquisa geral, para o aparelho que atende todos (ticket 26). Nos aparelhos do hospital abre-se sempre um link de totem: o `/avaliar` e o `/s/:setor` são para o celular do paciente e não recomeçam sozinhos.
  - **O comportamento fica num lugar só**, e as duas telas não podem divergir: o limite de tempo, o "Ainda está aí?" e o reinício, no componente `Totem` (`features/pesquisa/components/`); a tela cheia, a tela acesa e o bloqueio do zoom, no `useModoTotem`; a busca da pesquisa, que tenta de novo sozinha, no `useConsultaDaPesquisa`. As páginas só dizem quando há uma avaliação em andamento e como apagá-la.
  - **O limite conta pela hora do último toque** (`vigiarInatividade`, em `inatividade.ts`), e não só pelo `setTimeout`, que para quando a tela apaga. Ao voltar, com o limite e o aviso vencidos, a avaliação recomeça antes do primeiro desenho, sem o aviso. Os tempos vêm da API (`totem`), e o Super Admin os muda em Configurações; sem eles, o totem geral não abre. O aparelho os busca ao recomeçar: a avaliação que já está na tela, e a primeira de um totem parado na abertura, ainda usam os antigos.
  - **Em andamento** vai de "Começar" ao agradecimento, e inclui a abertura com algo da pessoa na memória: as respostas de quem voltou da primeira pergunta e os setores marcados.
  - **Totem deitado:** a variante `totem-deitado:` (`globals.css`) aperta as margens e a escolha dos setores, para a lista e os botões do rodapé caberem em 1366×768.
- **Pedidos de retorno (`/painel/contatos`):** a fila de trabalho da Ouvidoria (ticket 25). Quem vai ligar assume o pedido, revela o telefone, registra cada ligação e encerra com um desfecho e uma mensagem; quem não vai mais ligar devolve para a fila, e o Super Admin libera o de outra pessoa.
  - **Abas no endereço** (`?aba=fila`, `comigo`, `atendimento`, `encerrados` ou `todos`, em `features/contatos/abas.ts`): são links, e a paginação recomeça ao trocar. Sem aba, o `useAba` abre "Comigo" para quem tem algum pedido e "Na fila" para quem não tem, e põe a escolha no endereço, para ela não mudar sozinha quando a pessoa assume um pedido.
  - **Quem vê cada botão** sai de uma função só (`acoesDoPedido`, em `atendimento.ts`), pelo status, por quem está com o pedido e pelo perfil. A API continua decidindo: o 403 e o 409 viram aviso com a mensagem dela, ou aparecem no diálogo sem apagar o que foi escrito, e a lista se atualiza.
  - **Os diálogos ficam na página, não no cartão:** o pedido pode sair da lista com o diálogo aberto. Depois de cada ação, se o botão usado saiu da tela, o foco vai para o cartão do pedido ou para a contagem da aba (a `focoReserva` da `JanelaDoFormulario` e da `Confirmacao`, em `components/crud.tsx`).
  - **O que foi escrito sobre a conversa é dado do paciente:** não vai para o navegador nem para o `console`, e as gravações usam o `dadoDoPaciente` do `useSalvar`, que as tira da memória do TanStack Query assim que terminam.
- **Dados pessoais na tela:** a TV nunca mostra comentário, reclamação, telefone ou outro dado pessoal. O telefone aparece sempre mascarado (`•••• 0042`); o número completo, só em "Revelar telefone", no pedido que está com a própria pessoa e, para o Super Admin, em todos.
- **Navegadores antigos das TVs e dos totens** (ticket 31): o site abre desde o Chromium 53, o das Smart TVs de 2018. Abaixo disso o navegador não tem variáveis de CSS, a base do Tailwind 4. A lista fica num lugar só, o `browserslist` do `package.json`, e vale para as duas ferramentas do build:
  - o `@vitejs/plugin-legacy` (no `vite.config.ts`) gera uma segunda versão do JavaScript, com o que falta nesses navegadores (polyfills). Eles a baixam sozinhos, e os novos continuam baixando só a versão de hoje, sem peso a mais;
  - o `postcss-preset-env` (no `postcss.config.js`) reescreve o CSS do Tailwind na forma antiga: as camadas (`@layer`), as media queries com `>=`, o aninhamento e as propriedades lógicas (`padding-inline`), que um navegador antigo descarta por inteiro. Ficam desligadas as reescritas que precisariam de um script no navegador;
  - o que não tem tradução fica fora das telas da TV (`/tv`): grid, `gap` no flex, `:focus-visible`, os utilitários com `:is()` e `:where()` (`space-*`, `divide-*`, `group-*`), as bordas do Tailwind (o estilo delas depende do `@property`, do Chromium 85), `translate-*` e `scale-*` sozinhos, `dvh` e `clamp()` sem a linha de antes. Nelas, o espaço entre os itens vem da margem (`[&>*+*]:mt-...`), e as casas, as teclas e os botões têm CSS próprio no `globals.css`. O `tests/navegadores-antigos.test.ts` faz o build e confere o CSS e a versão antiga do JavaScript.
- **Desempenho:** cada área (pesquisa, totem, painel, TV) é carregada sob demanda. Quem abre a pesquisa pelo QR Code não baixa gráficos nem nada do painel. O menu de acessibilidade só baixa no primeiro toque no botão, e o script do VLibras (2 kB) entra quando o navegador está livre; o avatar dele só baixa quando a pessoa abre o tradutor.
- **Revisão:** ao terminar uma área ou uma tela nova, revise com a skill `web-design-guidelines` e corrija o que ela apontar, ou registre por que não corrigiu (seção 2 do plano do front).

### Idioma, nomes e pastas

- **Domínio em português** (`setores`, `perguntas`, `respostas`, `classificacao`); **termos técnicos em inglês** (`hook`, `store`, `schema`, `query`). Identificadores sem acentos; textos para o usuário em português correto, com acentos.
- Componentes React em PascalCase (`EscalaNps.tsx`), hooks como `useFluxoPesquisa.ts` e os demais arquivos em minúsculas, com hífen quando precisar (`query-client.ts`).
- Código organizado por assunto: cada um em `src/features/<assunto>/`, com `api.ts`, `hooks/`, `components/`, `pages/` e `schemas.ts` quando precisar. O que várias áreas usam fica em `src/components/` e `src/lib/`. `src/components/ui/` é código gerado pelo shadcn/ui.
- Formulários com React Hook Form e Zod, com mensagens em português. A validação do front só avisa antes do envio; quem decide é a API.

### Contrato com a API

- **O front só conhece a API pelo `openapi.json`**, gerado e commitado pela API (`../fhdod-satisfacao-api/openapi.json`). O front nunca copia código do backend.
- **Uma funcionalidade que mexe nos dois lados vira dois PRs ligados:** o da API entra primeiro, com o `openapi.json` atualizado; depois o do front, com os tipos regenerados. Os dois PRs se citam na descrição.
- Campo que a tela precisa e o contrato não tem se combina com a API, nunca se inventa no front. Exemplo: o `temRespostas` da pergunta, anotado no registro de 10/11.
- Os códigos de erro que o front trata são os sete do contrato: `VALIDACAO`, `NAO_AUTENTICADO`, `SEM_PERMISSAO`, `NAO_ENCONTRADO`, `CONFLITO`, `LIMITE_ATINGIDO` e `ERRO_INTERNO`.

## Segurança e LGPD

- **Nenhum segredo no Git.** O `.env` nunca é commitado; o `.env.example` traz só os nomes das variáveis e exemplos falsos. Nenhuma variável do front começa com `VITE_`, então nada do `.env` vai para o site.
- **Nenhum dado real de paciente**, em lugar nenhum: dados simulados, testes, prints, issues, PRs e registros usam só dados inventados, com telefones claramente fictícios.
- Telefone, senha, tokens e os códigos do convite e da TV não vão para o `console` nem para mensagens de erro. Os únicos tokens que aparecem num endereço são o da TV e o do convite (`/convite#<token>`), e eles ficam depois do `#`, a parte que o navegador nunca envia ao servidor.
- Ao usar uma ferramenta de IA, não cole nela o `.env`, dados reais nem logs de produção.

## Comandos do projeto

Node.js 26 (a versão fica no `.nvmrc`, a mesma da API) e pnpm 12 (a versão fica em `packageManager`; sem o pnpm instalado, `npm install --global pnpm@12`, porque o Node 26 não traz mais o Corepack). Com outra versão do Node, o pnpm só avisa; o CI usa sempre a do `.nvmrc`. O passo a passo para rodar está no [README](README.md), e os endereços de cada área, no [`docs/referencia.md`](docs/referencia.md).

| Comando | O que faz |
| --- | --- |
| `pnpm install` | Instala as dependências e liga os hooks do Git |
| `pnpm dev` | Servidor de desenvolvimento em `http://localhost:5173`, que repassa `/api` para a API local (`API_URL`, padrão `http://localhost:3333`) |
| `pnpm build` | Gera o site estático em `dist/` |
| `pnpm preview` | Serve o `dist/` para conferir o build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Checagem de tipos do TypeScript |
| `pnpm test` | Testes (Vitest) |
| `pnpm format` | Formata o projeto com o Prettier (menos os `.md`, o `pnpm-lock.yaml` e o `schema.d.ts`) |
| `pnpm api:tipos` | Gera `src/lib/api/schema.d.ts` a partir do `openapi.json` da API (`OPENAPI_JSON`, padrão `../fhdod-satisfacao-api/openapi.json`) |

- **Antes de cada commit**, o Husky roda o ESLint e o Prettier nos arquivos alterados (lint-staged), e o commitlint confere a mensagem: Conventional Commits, com os tipos deste arquivo e sem coautoria nem assinatura do Claude. É a mesma configuração da API.
- **CI:** o `.github/workflows/ci.yml` instala com o pnpm (com cache) e roda lint, tipos, testes e build em todo pull request e em cada push na `develop` e na `main`. O modelo de PR fica em `.github/pull_request_template.md`.
- **Formatação:** o commit que passou o Prettier no projeto todo está no `.git-blame-ignore-revs`, que o `git blame` do GitHub pula. Para o da máquina pular também: `git config blame.ignoreRevsFile .git-blame-ignore-revs`.
- **Contrato mudou na API:** rode `pnpm api:tipos` e commite o `schema.d.ts` gerado no mesmo PR que usa o contrato novo. O ESLint e o Prettier não mexem nele. O gerador descreve o binário do contrato (`format: binary`) como `Blob`, o arquivo do navegador.
- **Pesquisa:** usa a API de verdade; para abrir com o `pnpm dev`, a API precisa estar rodando, com um setor cadastrado (README, em "Como rodar").
- **Login:** é o da API, com as contas de lá (README, em "Como rodar"). O front não tem atalhos próprios: a entrada sem senha da demonstração pública ("Testar sem senha", `EntradaDeDemonstracao`, ticket 24) só aparece quando a API a liga (`DEMO_LOGIN_ENABLED=true`, ticket 31 de lá); sem ela, o `GET /auth/demonstracao` dá 404 e o login fica só com o formulário.
- **Convite:** crie um usuário no painel, como Super Admin, e abra o link da janela do convite. O link usa o endereço de onde o painel está aberto, então no `pnpm dev` ele abre na mesma máquina.
- **Demonstração pública na Vercel:** o `vercel.json` repassa o `/api` para a API da demonstração (https://fhdod-satisfacao-api-weld.vercel.app), no mesmo domínio do site, como o Caddy, e serve o `convite.html` em `/convite`. O projeto da Vercel só constrói a produção, e só com o repasse no `vercel.json`. Na publicação do hospital, o destino do repasse vira o da API do hospital (README da API, em "Publicação", passo A5).
- **Cadastros:** setores, categorias, turnos, perguntas e usuários são os da API. Para a pesquisa abrir, cadastre no painel um setor com perguntas (`docs/referencia.md`, em "Sem os dados de demonstração").
- **Indicadores, respostas e pedidos de retorno:** são os da API. Para terem o que mostrar, rode os dados de demonstração da API (`pnpm db:demo`, no `docs/demonstracao.md` de lá) ou responda a pesquisa de um setor cadastrado.
- **TV:** os números e as telas são os da API. Os dados de demonstração de lá abrem em `/tv#demo-recepcao-fhdod`; outras telas se criam no painel, em "Telas de TV": abra `/tv` em outro navegador e digite o código que a janela mostra. Para voltar à tela do código numa TV que já entrou, aperte "Digitar outro código" quando ela recusar o acesso, ou apague os dados do site no navegador.
- **Exportações:** o resumo em Excel e em PDF e as respostas em Excel são gerados pela API, com os filtros da tela; o telefone só vai para quem tem `contatos:ver`, e quem decide é a API.
- **Escalas:** são as da API. Os dados de demonstração de lá trazem uma escala semanal confirmada da Internação e do Pronto Atendimento, e as planilhas para testar a importação, com nomes inventados, ficam em `../fhdod-satisfacao-api/docs/modelos/` (o formato está no `docs/escalas.md` de lá). A planilha real do hospital tem nomes de profissionais e nunca vai para o Git, issues, PRs ou registros.
- **Sem dados simulados:** tudo o que o front mostra vem da API, e não há simulação de falha pela URL (os antigos `?falha=` saíram). Os dados de demonstração ficam só na API (`pnpm db:demo`, no `docs/demonstracao.md` de lá); as falhas se testam com a API parada ou com o navegador offline. Dado novo para uma tela entra no contrato da API, nunca num mock do front.

## Onde estão as coisas

| O quê | Onde |
| --- | --- |
| Regras de negócio, contrato e arquitetura | [Plano de Desenvolvimento](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/blob/develop/docs/Plano%20de%20Desenvolvimento%20-%20FHDOD.md), no repositório da API |
| Telas, interface, dispositivos e acessibilidade | [`docs/plano-frontend.md`](docs/plano-frontend.md) |
| Tickets | [`docs/tickets/`](docs/tickets/) e as issues do GitHub |
| Rotas, guardas de acesso e o menu do painel | [`src/app/rotas.tsx`](src/app/rotas.tsx) (o `createBrowserRouter` fica no `router.ts`), [`src/app/guards.tsx`](src/app/guards.tsx) e [`src/components/layout/menu.ts`](src/components/layout/menu.ts) |
| Registros das entregas e decisões de interface | [`docs/registros/`](docs/registros/) |
| Cliente HTTP, tipos gerados do contrato e erro padrão | [`src/lib/api/`](src/lib/api/) e o gerador, em [`scripts/api-tipos.mjs`](scripts/api-tipos.mjs) |
| Variáveis do ambiente de desenvolvimento | [`.env.example`](.env.example) |
| Dados de demonstração | Na API: `pnpm db:demo`, com o código em `../fhdod-satisfacao-api/prisma/seeds/demonstracao/` |
| API de mentira dos testes dos `api.ts` | [`src/test/api-falsa.ts`](src/test/api-falsa.ts) |
| Cores, fonte e temas | [`src/styles/globals.css`](src/styles/globals.css) |
| CI e modelo de pull request | [`.github/`](.github/) |
| Imagem Docker e Caddy: HTTPS, repasse de `/api` e cache | [`Dockerfile`](Dockerfile), [`Caddyfile`](Caddyfile) e o [`docs/referencia.md`](docs/referencia.md), em "Imagem Docker" |
| Navegadores antigos das TVs: a lista, a versão antiga do JavaScript e o CSS reescrito | O `browserslist` do [`package.json`](package.json), [`vite.config.ts`](vite.config.ts) (o plugin legacy), [`postcss.config.js`](postcss.config.js) e o teste [`tests/navegadores-antigos.test.ts`](tests/navegadores-antigos.test.ts) |
| A TV: o código, o teclado da tela e o acesso guardado | [`src/features/tv-wall/`](src/features/tv-wall/): `codigo.ts`, `teclado.ts`, `acesso.ts` e `instrucoes.ts` |
| Card do link do convite no WhatsApp | [`convite.html`](convite.html), [`scripts/card-do-convite.ts`](scripts/card-do-convite.ts) e [`src/assets/card-do-convite.png`](src/assets/card-do-convite.png) |
| Hooks do Git e regras das mensagens de commit | [`.husky/`](.husky/) e [`commitlint.config.js`](commitlint.config.js) |
| Configuração do Claude Code para o time | [`.claude/settings.json`](.claude/settings.json) |
| API | `../fhdod-satisfacao-api`, com o próprio `AGENTS.md` |

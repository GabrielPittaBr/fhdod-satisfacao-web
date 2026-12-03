# Registro de ações no painel

03/12/2026 · Agente (Claude Code)

> Ticket [16](../tickets/16-registro-de-acoes.md), issue [#30](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/30). Liga o painel ao `GET /auditoria` e ao `GET /auditoria/pessoas`, do ticket 23 da API (GabrielPittaBr/fhdod-satisfacao-api#48), que já está na `develop` de lá.
>
> A API já gravava quem fez o quê no painel (entradas, mudanças nos cadastros e nas perguntas, exportações e telefones revelados), mas ninguém conseguia ler. Agora o Super Admin e o Gestor de setor têm a página "Registro de ações", cada um com o que a API deixa ver.

## O que foi feito

- **Tipos do contrato:** o `schema.d.ts` gerado de novo do `openapi.json` da API. O `tipos.ts` só renomeia: `AcaoRegistrada`, `MudancaDaAcao`, `ValorDaMudanca`, `AcaoDaAuditoria`, `CampoDaMudanca`, `PessoaDaAuditoria` e `FiltrosAuditoria`.
- **`features/auditoria/api.ts`:** `listarAcoes(filtros)` ↔ `GET /auditoria` e `listarPessoasDoRegistro()` ↔ `GET /auditoria/pessoas`, pelo `pedirComToken`.
- **Página `/painel/auditoria`** (`AuditoriaPage`), no grupo Administração do menu (ícone `History`, `auditoria:ver`), com `ExigePermissao(['auditoria:ver'])`:
  - **filtros** (`FiltrosDoRegistro`): o período ("Todo o período", o padrão, e os do dashboard, com "Escolher datas"), "Quem fez" (pelo `/auditoria/pessoas`), a ação (as 25 do contrato, em grupos pelo assunto) e o setor (pelo `GET /setores`, que já devolve só os da pessoa). Moram no endereço (`?periodo=…&pessoa=…&acao=…&setor=…`), como no dashboard e em Respostas;
  - **cada ação numa linha que se lê como frase** (`LinhaDaAcao`): o dia e a hora de Brasília, quem fez (nome e perfil), o que fez ("editou a pergunta"), sobre o quê (o nome que a API manda: o texto da pergunta entre aspas, a resposta pelo número) e os setores. As exportações mostram os filtros do arquivo e o que ele levou ("120 avaliações e 3 telefones completos");
  - **"O que mudou"**, fechado até a pessoa abrir (`<details>`), com o antes e o depois de cada campo: lado a lado no computador, um embaixo do outro no celular. A ordem das perguntas aparece como duas listas numeradas. Nas criações, "O que foi criado", só com os campos que ganharam valor;
  - **o IP**, só quando a API manda o campo (para o Super Admin). Vindo `null`, "IP: não identificado";
  - **paginação** de 20, com o total ("28 ações encontradas"), e os estados de sempre do `Consulta`: carregando, erro com "Tentar de novo" e a lista vazia ("Nenhuma ação com esses filtros…").
- **Nomes** (`lib/rotulos.ts`): `ROTULO_ACAO` e `ROTULO_CAMPO`, tipados como `Record` dos enums do contrato. Ação ou campo novo na API quebra o `pnpm typecheck` até ganhar nome.
- **Horário de Brasília** (`dataHoraDeBrasilia`, em `lib/format.ts`): pelo `Intl.DateTimeFormat` com `America/Sao_Paulo`, qualquer que seja o fuso do aparelho.
- **Filtros do dashboard** (`dashboard/filtros.ts`): as datas de cada período (`datasDoPeriodo`), a leitura de um ID (`lerId`) e o `alterar` da URL (`useParametros`) saíram do `useFiltros`, para o registro usar. O dashboard e as respostas continuam iguais.
- **Ajuda:** a seção "Registro de ações" (`auditoria:ver`), com o que fica registrado, o que o Super Admin vê (tudo, com o IP) e o que o Gestor vê (as pessoas dos seus setores, sem o IP).
- **Perfis dos testes** (`test/permissoes-dos-perfis.ts`): o Gestor ganhou `auditoria:ver`, como no `/auth/me` da API desde o ticket 23 de lá.
- **Documentos:** o README cita o endereço da página e a seção da Ajuda; o `AGENTS.md` ganhou a linha do menu, o escopo `auditoria` e a regra da página.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| "Todo o período" é o padrão, e não os últimos 30 dias do dashboard | Quem abre o registro procura uma ação ("quem mudou esta pergunta?"), que pode ser antiga. A API já manda da mais recente para a mais antiga e, sem as datas, vai até a primeira |
| A ação vira uma frase, e não uma tabela de colunas | É o que o critério pede. Numa tabela, o antes e o depois de um texto longo (o de uma pergunta) não cabem no celular de 360 px |
| "O que mudou" fica fechado (`<details>`), com os campos no resumo ("O que mudou: texto e categoria") | Com os 20 antes e depois abertos, a página fica longa demais para achar a linha certa. O resumo já diz o que mudou, e o `<details>` abre com toque, clique e teclado sem código nenhum, como o "Ver os números em tabela" do dashboard |
| O antes numa caixa cinza e o depois numa caixa com borda, cada uma com a palavra "Antes" ou "Depois" | Sem verde nem vermelho: as cores da escala são só da escala, e a ferrugem é só de erro de formulário |
| A ordem das perguntas em duas listas numeradas | A API manda a lista dos textos, antes e depois. Numeradas, uma pergunta por linha, dá para ver qual subiu |
| O dia e a hora pelo `Intl.DateTimeFormat`, com o fuso de Brasília, e não pelo `date-fns` | A API grava em UTC, e o critério pede o horário de Brasília. O `date-fns` usa o fuso do aparelho; o `Intl` com `America/Sao_Paulo` mostra a mesma hora em qualquer aparelho |
| O IP aparece se o campo veio; com `null`, "não identificado" | Quem decide quem recebe o IP é a API (só o Super Admin). O front não olha o perfil: só confere se o campo existe |
| Os nomes num `Record<AcaoDaAuditoria, string>` e um teste que lê os enums do `schema.d.ts` | O critério pede que ação nova quebre o `typecheck`. O teste confere o mesmo ao rodar e garante que nenhum nome sobra |
| Uma ação com um código que o front ainda não conhece aparece com o código | Melhor mostrar a linha com o código do que esconder uma ação registrada |
| No filtro "Ação", as 25 ações em grupos pelo assunto (`<optgroup>`), as mesmas para todos | 25 opções soltas são difíceis de percorrer. O Gestor vê também as ações que só o Super Admin faz: o front não decide pelo perfil, e o filtro dele só volta vazio |
| A página da lista fica na tela, e não no endereço. Mudar um filtro, pela tela ou pelo endereço, volta à primeira página | O critério pede os filtros no endereço, como em Respostas, que também guarda a página na tela. E o registro muda a cada ação nova: a página 2 de hoje não é a de amanhã |
| Ao trocar de página, o foco vai para o total ("28 ações encontradas"), no topo da lista | Quem usa o teclado ou o leitor de tela continua do começo da página nova, e não do botão "Próxima", lá embaixo |
| O período, as datas e o `alterar` saíram do `useFiltros` do dashboard | O registro usa os mesmos períodos e o mesmo jeito de guardar os filtros no endereço. Uma cópia do código ficaria diferente com o tempo |

## Ferramentas e skills usadas

- Claude Code, com o painel de navegador do app (as conferências) e o Playwright (os prints em tamanho exato).
- A API da `develop` (9be2267, o merge do ticket 23), num banco descartável (`satisfacao_e2e`, no container de testes), com o seed e os dados de demonstração. As ações do registro foram geradas por um script contra essa API: entradas dos quatro perfis, a edição, a ordem e a situação de uma pergunta, exportações, um telefone revelado, um setor, uma categoria, uma tela de TV e mudanças no perfil e nos setores de um usuário.
- A skill `web-design-guidelines`, com as regras baixadas de novo no dia. O que ela apontou nos arquivos desta entrega:

  | Regra | O que foi feito |
  | --- | --- |
  | Botões e links precisam de estado de hover | O resumo do "O que mudou", que parece um link, perde o sublinhado com o mouse em cima, como os links da Ajuda |
  | Identificadores com `translate="no"` | O IP fica fora da tradução automática do navegador |
  | O estado da tela no endereço, paginação incluída | Os filtros moram no endereço; a página não, como em Respostas (ver "Decisões e por quê") |
  | "Title Case" nos títulos e botões | Não se aplica: em português, só a primeira letra é maiúscula, como no resto do sistema |

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` sem erros. Os testes são 209, em 30 arquivos; 31 deles são novos:
  - `auditoria/api.test.ts`: os filtros na query string, só a página quando a URL não tem filtro, a lista de pessoas e o 403;
  - `auditoria/filtros.test.ts`: o padrão "Todo o período", as datas de cada período, quem fez, a ação e o setor, os valores que a API não conhece e o filtro "Ação" com cada ação do contrato uma vez;
  - `auditoria/linha.test.ts` e `LinhaDaAcao.test.tsx`: a frase de cada tipo de ação (as aspas na pergunta, o número da resposta), o antes e o depois, a criação, a exportação, a linha sem autor e o IP só quando a API manda;
  - `lib/rotulos.test.ts`, com um nome para cada ação e cada campo dos enums do `schema.d.ts`, e `lib/format.test.ts`, com o horário de Brasília, também na virada do dia;
  - `menu.test.ts` e `secoes.test.ts`: o item do menu e a seção da Ajuda para o Super Admin e o Gestor, e não para a Ouvidoria e o Visualizador. O `rotas.test.ts` conferiu sozinho que a rota pede a mesma permissão do item.
  - Os testes pegam o erro: com o IP sempre na tela, a query string sem os filtros e o período padrão trocado para 30 dias, sete deles falharam. Os arquivos foram restaurados de uma cópia.
- **No navegador**, com a API e o banco descartável:
  - **Super Admin, em 1366×768:**
    - as 28 ações em duas páginas, com o IP, e o "Próxima" leva o foco ao total, no topo da lista;
    - "O que mudou" na edição da pergunta (texto e categoria), na ordem das perguntas, na situação de uma pergunta e de uma tela de TV, no perfil e nos setores de um usuário;
    - "O que foi criado" no setor (com o endereço `/s/tomografia`), na categoria e na tela de TV;
    - as exportações com os filtros e os telefones, e o telefone revelado com o número da resposta;
    - "Quem fez", "Ação" e "Escolher datas" mudam o endereço e voltam à primeira página, e `?acao=criacao_de_turno` mostra "Nenhuma ação com esses filtros";
    - o resumo do "O que mudou" abre com o Enter, com o contorno do foco.
  - **Super Admin, em 360×740:** os filtros um embaixo do outro e os detalhes abertos, sem rolagem horizontal.
  - **Com o texto em 130%**, nos dois tamanhos e com todos os detalhes abertos, sem rolagem horizontal.
  - **Gestora do Pronto Atendimento e da Internação, em 1366×768:** o item no grupo Administração e 11 ações, todas dela (no banco de teste, ninguém mais dos setores dela fez nada), sem as do Super Admin e da Ouvidoria e sem o IP. Em "Quem fez", só ela; em "Setor", só os dois setores dela. A seção "Registro de ações" aparece na Ajuda dela.
- **Prints para o PR**, em `prints-ticket-16/`, ao lado dos repositórios (fora do Git): o registro do Super Admin e o "O que mudou" em 1366×768, os filtros e os detalhes em 360×740 (também com o texto em 130%) e o registro da Gestora.

## O que mudou em relação ao plano

- **Rota nova:** o plano do front não tinha o registro de ações, que era só da API. A página entra em `/painel/auditoria`, no grupo Administração, como o ticket 14 previu. O plano não foi editado, como nas rotas novas dos tickets anteriores: a mudança fica neste registro.
- **Fora do ticket, por causa dele:** o período, as datas e o `alterar` da URL saíram do `useFiltros` do dashboard, sem mudar o que ele faz.

## Pendências e dúvidas

- **Revisão:** o PR entra na `develop` com a aprovação de outra pessoa do time. Depois do merge, a issue #30 é fechada à mão.
- **Conflito com o PR #40 (ticket 15):** os dois mexem no `menu.ts`, no `menu.test.ts`, no README e no `AGENTS.md`. Quem entrar depois resolve: as perguntas ficam no grupo Pesquisa, e o registro, em Administração.
- **Prints do PR:** entram arrastados para o PR no GitHub, porque o `gh` não anexa imagens.

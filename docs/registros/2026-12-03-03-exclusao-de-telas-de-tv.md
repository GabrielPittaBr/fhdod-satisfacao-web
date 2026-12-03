# Exclusão de telas de TV no painel

03/12/2026 · Agente (Claude Code)

> Ticket [17](../tickets/17-exclusao-de-telas-de-tv.md), issue [#31](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/31). Depende da rota `DELETE /tv-telas/:id` da API (ticket 26 de lá, GabrielPittaBr/fhdod-satisfacao-api#51, PR #60), já na `develop` da API.
>
> Até aqui, uma tela de TV só podia ser desativada e ficava na lista para sempre, com as telas de teste e as de links que vazaram. Agora o Super Admin a exclui: ela sai da lista, e o link nunca mais abre.

## O que foi feito

- **`excluirTela(id)`** no `features/tv-wall/api.ts`: `DELETE /api/v1/tv-telas/{id}` pelo `pedirComToken`, com o 204 da API.
- **Tipos gerados de novo** (`pnpm api:tipos`, com a `develop` da API): a rota nova e a ação `exclusao_de_tela_de_tv`. Vieram junto as mudanças de contrato de outros tickets da API (o motivo da nota ruim, o `temMotivo` da lista de respostas e o `senhaAtual` opcional da troca de senha), que não quebram nada no front.
- **"Excluir" em Telas de TV**, ao lado de "Desativar" e "Ativar de novo", em toda tela, ativa ou desativada, com o rótulo "Excluir a tela <nome>" para o leitor de tela. Abre a `Confirmacao` de `components/crud.tsx`:
  - o título diz o nome da tela ("Excluir a tela Recepção principal?");
  - o texto diz que a tela sai da lista, que o link nunca mais abre e que a exclusão não se desfaz; com a tela ativa, também que a TV que usa o link para de mostrar os números (o texto fica em `features/tv-wall/exclusao.ts`);
  - o botão "Excluir tela" vai na cor de erro (`--destructive`, a ferrugem `#A63D00`), pela opção nova `perigosa` da `Confirmacao`.
- **Depois de excluir:** a lista recarrega e aparece o aviso "Tela excluída" (o `useSalvar`, como em "Desativar"). O erro aparece com a mensagem da API, como o "Tela não encontrada." de uma tela que já tinha sido excluída.
- **A `Confirmacao` devolve o foco:** ao fechar, o foco volta ao botão que a abriu (`useVoltaDoFoco`), como no `DialogoFormulario`. Antes ele caía no `<body>`, também no "Redefinir senha" de Usuários. Quando confirmar tira o botão da tela, como o "Excluir" da tela excluída, a opção `focoAoConfirmar` diz para onde o foco vai: em Telas de TV, o "Nova tela".
- **Desativar e excluir explicados:** a descrição de Telas de TV, a janela do link ("Se perder, exclua esta tela e crie outra. Desativar só pausa a tela...") e o passo a passo da Ajuda, o mesmo que o "Como colocar na TV" abre. A dica da Ajuda e a mensagem da TV ("O link pode estar incompleto, ou a tela foi desativada ou excluída.") citam a tela excluída.
- **Registro de ações:** a ação `exclusao_de_tela_de_tv` ganhou o nome "Excluiu a tela de TV" (`lib/rotulos.ts`) e entrou no grupo "Telas de TV" do filtro "Ação" (`features/auditoria/filtros.ts`). Sem o nome, o `pnpm typecheck` quebrava, como o `AGENTS.md` prevê. A linha mostra o nome da tela excluída, que a API busca na própria linha da exclusão.
- **Documentação:** o README ("Colocar a TV no ar"), o plano do front (Telas de TV e a mensagem da TV) e o `AGENTS.md` (o 401 da TV).

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| "Excluir" em botão com contorno, como os outros da linha, e a cor de erro só na confirmação | O critério pede a ferrugem no botão de confirmar. Na lista, um botão colorido em cada linha chamaria mais atenção que "Desativar", que é o mais usado; o ícone da lixeira já diferencia |
| A variante `destructive` do botão, que já existe, e não uma cor nova | A variante usa o `--destructive` do `globals.css`, a ferrugem dos erros de formulário (regra das cores do `AGENTS.md`). Texto `#A63D00` sobre o fundo claro da variante passa do contraste AA |
| A opção `perigosa` na `Confirmacao`, desligada por padrão | O "Redefinir senha" continua com o botão verde-petróleo: a senha muda, mas a pessoa continua no sistema. Só a ação que apaga algo de vez vai em ferrugem |
| O foco em "Cancelar" ao abrir a confirmação | É o que o `AlertDialog` do Radix faz, e o certo numa ação que não se desfaz: um Enter sem querer não exclui nada |
| A volta do foco na `Confirmacao`, e não só em Telas de TV | O `AGENTS.md` pede que o foco volte ao botão que abriu o diálogo. A `Confirmacao` não seguia a regra, então quem usa o teclado voltava para o começo da página também em Usuários |
| `focoAoConfirmar` em vez de mover o foco no `aoConcluir` do `useSalvar` | A API local responde antes de a confirmação terminar de fechar. Movido no `aoConcluir`, o foco ia para o "Nova tela" e depois a confirmação o devolvia ao "Excluir", que sumia com a lista recarregada |
| "Nova tela" como destino do foco depois de excluir | A linha da tela some, e o aviso "Tela excluída" é anunciado pelo leitor de tela. O "Nova tela" fica no topo, perto do que a pessoa faz em seguida: criar a tela com o link novo |
| O texto da TV ativa diz "na próxima atualização, em até 30 segundos", e não "na hora" | A TV busca os números a cada 30 segundos, e a API corta o link na consulta seguinte. Dizer "na hora" prometeria o que não acontece (ver "O que mudou em relação ao plano") |
| O texto da confirmação num arquivo à parte (`exclusao.ts`), com teste | A página não exporta nada além do componente (regra do React Refresh), e as duas versões do texto, com a tela ativa e desativada, ficam testadas |
| Desativar para pausar, excluir para link perdido ou vazado | Ativada de novo, a tela desativada abre com o mesmo link. Se o link vazou, só a exclusão garante que ele nunca mais abra |

## Ferramentas e skills usadas

- Claude Code, lendo a issue, o registro do ticket 26 da API e o `openapi.json` da `develop` de lá.
- A API da `develop` no banco de desenvolvimento (5434), com os dados de demonstração, e o `pnpm dev` do front.
- O navegador do Claude Desktop, para os fluxos com teclado, mouse e toque e os dois tamanhos de tela, e o Playwright, para os prints.
- A skill `web-design-guidelines` não rodou: a entrega muda uma tela que já existe (um botão e uma confirmação que já existia), e a regra do `AGENTS.md` é para área ou tela nova. Os pontos dela que valem aqui (foco visível, foco que volta, rótulo para o leitor de tela, contraste e área de toque) foram conferidos à mão.

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` sem erros: 248 testes em 35 arquivos, 4 novos:
  - `tv-wall/api.test.ts`: a `DELETE` com o 204 e sem corpo, na API de mentira, e o 404 com a mensagem da API;
  - `tv-wall/exclusao.test.ts`: o texto com o nome da tela e o "não se desfaz", e a frase da TV só para a tela ativa.
- **No painel, como Super Admin, com a API de verdade:**
  - criei a tela "Teste da exclusao" e abri o link numa aba: a TV mostrou os números, e o "Último acesso" apareceu na lista;
  - pelo teclado (Enter no "Excluir", Tab até "Excluir tela" e Enter), a tela saiu da lista, o aviso "Tela excluída" apareceu e o foco foi para o "Nova tela". Na aba da TV, em até 30 segundos, apareceu "Esta tela não está ativa", com a mensagem nova;
  - o erro da API: com a confirmação aberta, apaguei a tela "Teste do erro" direto no banco, como se outra pessoa a tivesse excluído. Ao confirmar, apareceu o aviso "Tela não encontrada.", da API, e a lista recarregou;
  - uma tela desativada ("Teste desativada"), com o mouse: a confirmação não fala da TV, e a exclusão funcionou;
  - Escape e "Cancelar" (mouse e toque) fecham sem excluir, com o foco de volta no "Excluir" da linha. Em Usuários, o foco agora volta ao "Redefinir senha";
  - no Registro de ações, a linha "excluiu a tela de TV Teste da exclusao" e a ação no filtro "Ação";
  - a Ajuda, na seção da TV, com o passo novo e a dica.
- **Tamanhos:** em 360×740 e em 1366×768, a lista e a confirmação sem rolagem horizontal (a largura da página igual à da janela). No celular, os dois botões da linha ficam lado a lado, embaixo do nome, e os da confirmação, um embaixo do outro.
- **Prints para o PR**, em `prints-ticket-17/`, ao lado dos repositórios (fora do Git): a lista e a confirmação, em 1366×768 e em 360×740.

## O que mudou em relação ao plano

- **"Na hora":** o critério pede que a confirmação diga que a TV para de mostrar os números "na hora". O texto diz "na próxima atualização, em até 30 segundos", porque é o que acontece: a TV busca os números a cada 30 segundos, e a API corta o link nessa busca. O critério ficou marcado com essa ressalva.
- **Fora do ticket, por causa dele:** a `Confirmacao` passou a devolver o foco ao botão que a abriu, o que também corrige o "Redefinir senha" de Usuários.
- **Tipos gerados:** a regeneração trouxe também o contrato de outros tickets da API que já estão na `develop` de lá. Nada no front precisou mudar por eles.

## Pendências e dúvidas

- **Dados de teste no banco de desenvolvimento:** as três telas de teste foram excluídas. Ficou no Registro de ações a linha "criou a tela de TV 6": a tela "Teste do erro", apagada direto no banco para o teste do erro, não tem linha de exclusão, e por isso aparece pelo ID.
- **Revisão:** o PR entra na `develop` com a aprovação de outra pessoa do time. Depois do merge, a issue #31 é fechada à mão.
- **Prints do PR:** entram arrastados para o PR no GitHub, porque o `gh` não anexa imagens.

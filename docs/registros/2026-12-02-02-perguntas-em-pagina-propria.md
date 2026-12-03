# Perguntas em página própria, separada dos setores

02/12/2026 · Agente (Claude Code)

> Ticket [15](../tickets/15-perguntas-em-pagina-propria.md), issue [#29](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/29). Só no front, sem mexer na API.
>
> As perguntas moravam dentro de Setores, em `/painel/setores/:id/perguntas`. O gestor, que cuida das perguntas dos seus setores, precisava passar por uma página de cadastro que não era dele. Agora Setores e Perguntas são dois itens do grupo Pesquisa, e a página de perguntas tem a escolha do setor no topo.

## O que foi feito

- Menu: "Setores e perguntas" virou Setores (`/painel/setores`, `setores:gerenciar`, só o Super Admin) e Perguntas (`/painel/perguntas`, `perguntas:gerenciar`).
- Perguntas: o setor escolhido fica no endereço (`?setor=3`). Sem ele, ou com um valor que não é um ID, abre o primeiro setor do `GET /setores`. Com um setor só, a escolha não aparece. O 403 da API mostra "Você não tem acesso a este setor", e o 404, "Setor não encontrado". O gestor sem setor vê que quem liga os setores é o Super Admin, em Usuários. Um setor inativo ganha uma faixa de aviso.
- O endereço antigo `/painel/setores/:id/perguntas` leva a `/painel/perguntas?setor=:id` pelo `loader`, com `replace`. O botão "Perguntas" de Setores aponta para o endereço novo.
- "Links e QR Code" saiu do `SetoresPage` para `features/setores/components/LinksDaPesquisa.tsx`, usado pelas duas páginas.
- Ajuda: "Como a pesquisa chega ao paciente" diz onde fica o QR Code em cada página, e o tópico novo "Os setores e as perguntas" fala de cada uma pelas permissões de quem lê.
- Fora do ticket, achado na verificação: a volta do foco dos diálogos virou o `useVoltaDoFoco` (`lib/foco.ts`), o título dos diálogos não passa mais por baixo do X no celular, a rolagem do diálogo não vaza para a página, e a lista de perguntas mede a própria largura (com o texto em 130% em 1366 px, ela ficava com uma letra por linha).
- README e AGENTS.md citam a rota nova.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| Setor no endereço, com `replace` ao trocar | O link pode ser guardado e compartilhado; o voltar do navegador não passa por cada setor escolhido. É o mesmo padrão dos filtros do dashboard. |
| ID fora da lista é mantido; o que não é ID cai no primeiro setor | Quem decide o acesso é a API (403/404). O front não calcula permissão. Um `?setor=abc` não tem o que perguntar à API. |
| A escolha reaparece quando o endereço aponta para um setor fora da lista | Com um setor só e um 403, o gestor precisa de um caminho de volta para o setor dele. |
| A escolha fica fora do bloco que troca com o setor (`key`) | Ao trocar pelo teclado, o foco continua no campo. |
| Container queries (`@container`, `@lg:`, `@min-[58rem]:`) em vez de `sm:`/`xl:` | Medem em rem a largura da área, e respondem ao tamanho do texto da acessibilidade. |
| Diálogos: `useVoltaDoFoco`, `pr-8` no cabeçalho, `overscroll-contain`, `translate="no"` no link copiável | Revisão `web-design-guidelines` e o que apareceu na tela de 360 px. |

## Ferramentas e skills usadas

- Claude Code, com o navegador do app e o Playwright para a verificação e os prints.
- A API na `develop` (cf90c1a) num clone à parte, com um banco descartável (`satisfacao_e2e`) no container de teste e os dados de demonstração.
- Skill `web-design-guidelines` nas páginas e nos diálogos: dois apontamentos (rolagem contida nos diálogos e link copiável sem tradução), os dois corrigidos.

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (196 testes em 25 arquivos; antes, 177 em 24) e `pnpm build` passam.
- Testes novos: itens do menu por perfil, o redirecionamento do endereço antigo (com `replace`), o `?setor=` preservado e o `setorDaPagina` com IDs inválidos.
- Mutação: trocar o redirecionamento por um `Navigate`, tirar o setor do endereço ou usar `redirect` com push faz o teste falhar.
- No navegador, Super Admin em 1366×768 e gestora em 360×740: escolha do setor pelo teclado e pelo toque, setor inativo, `?setor=999`, `?setor=abc`, endereço antigo, 403 da API, Setores bloqueado para a gestora, menu do celular, diálogos com o foco de volta, criação e reordenação de pergunta persistidas, gestora com um setor e com nenhum, texto em 115% e 130%.

## O que mudou em relação ao plano

- `/painel/setores` passa a exigir só `setores:gerenciar`, e a rota nova `/painel/perguntas`, `perguntas:gerenciar`. O `docs/plano-frontend.md` não foi editado; a mudança de rotas fica registrada aqui.
- As correções dos diálogos e da largura da lista entraram por aparecerem na verificação desta tela.

## Pendências e dúvidas

- Revisão e merge do PR; fechar a #29 à mão (o número da issue não bate com o do ticket).
- Os prints estão fora do Git; entram no PR arrastando as imagens.
- Duas setas apertadas em milissegundos no campo de setor avançam um setor só, porque a troca de endereço é assíncrona. No ritmo de uma pessoa funciona; o dashboard tem o mesmo comportamento.
- O aviso "Ainda não há setores" do Super Admin não foi visto no navegador (pede um banco sem setores); está coberto pelo código, não por um teste de tela.
- Os diálogos de Telas de TV e de Usuários podem ter o mesmo título por baixo do X; não foram olhados.

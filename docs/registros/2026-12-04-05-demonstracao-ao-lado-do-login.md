# Login: a demonstração vira uma coluna ao lado no computador

04/12/2026 · Agente (Claude Code)

> Mudança pedida direto pelo time, sobre a entrada sem senha do [ticket 24](../tickets/24-demonstracao-publica.md). No computador, o bloco "Testar sem senha" empurrava o formulário de login para baixo da dobra. Agora, em telas largas, ele fica numa coluna ao lado, e o login continua no centro da tela, igual ao do servidor do hospital.

## O que foi feito

- **`src/features/auth/pages/LoginPage.tsx`:** a página virou uma grade. No celular e no tablet continua com uma coluna: o topo, a demonstração e o formulário, nessa ordem. Do `xl` (1280 px) em diante, são três colunas, `1fr | 28rem | 1fr`: o topo e o formulário ficam na do meio, e a demonstração na da direita, centralizada na altura. As linhas `1fr` de cima e de baixo absorvem a altura da demonstração, para ela não afastar o topo do formulário.
- **`src/features/auth/components/EntradaDeDemonstracao.tsx`:** o bloco passou de `<section>` a `<aside>` (um landmark complementar, com o mesmo título "Testar sem senha" pelo `aria-labelledby`) e aceita um `className` para a página posicioná-lo. No `xl`, o espaçamento interno fica um pouco menor, para a coluna caber em 1366×768 sem rolagem, e a frase "Entre com o e-mail e a senha abaixo" some, porque o formulário fica ao lado e não abaixo.

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (389 testes em 45 arquivos) e `pnpm build` passaram.
- No painel de navegador do Claude Code, com a API da `develop` e `DEMO_LOGIN_ENABLED=true`:
  - **1366×768:** o formulário fica centralizado (o centro dele em 683 px), a demonstração ocupa a coluna da direita com 718 px de altura e a página não rola, nem na vertical nem na horizontal. Entrar como Visualizador pela coluna leva ao painel.
  - **1280×800 e 1920×1080:** a mesma disposição, sem rolagem, com o formulário no centro.
  - **1024×768 e 360×740:** a coluna única de antes, com a demonstração entre o título e o formulário e a frase "abaixo" visível, sem rolagem horizontal.
  - **Sem a demonstração** (API sem `DEMO_LOGIN_ENABLED`, como no hospital): só o login, centralizado, como antes.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| Coluna ao lado só do `xl` (1280 px) para cima | Com o login em 28rem no centro, sobra para cada lado (largura − 448 px − margens) ÷ 2. Em 1280 px são cerca de 350 px, o mínimo para os cartões dos perfis ficarem legíveis; em 1024 px seriam 230 px. Abaixo disso, a coluna única de antes continua melhor |
| O login no centro exato, e não login e demonstração centralizados juntos | O pedido foi manter o login onde ele estaria de verdade. Quem entra pela demonstração vê a tela que o hospital vai ter, com um extra ao lado. Sem a demonstração, a terceira coluna fica vazia e nada se mexe |
| Um só `EntradaDeDemonstracao`, reposicionado pela grade | Renderizar duas cópias (uma por tamanho de tela) duplicaria os ids e o landmark. Com a grade, a ordem de leitura e de tabulação é a mesma em todos os tamanhos: título, demonstração, formulário |
| `<aside>` no lugar de `<section>` | A demonstração é complementar ao login, e no computador fica visualmente ao lado; o leitor de tela passa a anunciá-la como conteúdo complementar |
| Espaçamento menor só no `xl` | A coluna tem 400 px em 1366×768, e o texto dos perfis quebra em mais linhas. Com os espaços de antes, ela passava de 768 px e a página rolava |

## Ferramentas e skills usadas

- Claude Code, lendo o `AGENTS.md`, a página de login e o componente da demonstração.
- O painel de navegador do Claude Code, com uma API de teste na porta 3334 (`DEMO_LOGIN_ENABLED=true`) e o front na 5175 apontando para ela (`API_URL`).

## O que mudou em relação ao plano

- O ticket 24 pôs a entrada sem senha acima do formulário, em todas as telas. No computador ela agora fica ao lado.

## Pendências e dúvidas

- Nenhuma.

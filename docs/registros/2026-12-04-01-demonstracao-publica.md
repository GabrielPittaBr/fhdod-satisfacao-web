# Demonstração pública: entrada sem senha por perfil e deploy na Vercel

04/12/2026 · Agente (Claude Code) · [Ticket 24](../tickets/24-demonstracao-publica.md)

> A API entrou antes, no ticket 31 de lá (GabrielPittaBr/fhdod-satisfacao-api#65). A demonstração está em https://fhdod-satisfacao.vercel.app.

## O que foi feito

- **`EntradaDeDemonstracao`** (`features/auth/components/`): no login, entre a apresentação e o formulário, a seção "Testar sem senha", com um botão por conta do `GET /auth/demonstracao`. Cada botão mostra o perfil, o que ele faz e com quem e com quais setores entra ("Entra como Marta Schneider, com Internação e Pronto Atendimento"). O toque chama o `POST /auth/demonstracao`; enquanto entra, o botão diz "Entrando como Gestor de setor…" e os outros ficam parados. Um erro da API aparece embaixo, no aviso de sempre. A seção termina com o link para a pesquisa geral e onde ficam o totem e a TV.
- **`features/auth/api.ts`:** `buscarContasDeDemonstracao()`, que devolve `null` com o 404 (a entrada desligada), e `entrarNaDemonstracao(perfil)`, que guarda o token e a sessão como o `entrar`.
- **`O_QUE_O_PERFIL_FAZ`** saiu da página de usuários para o `lib/rotulos.ts`: a mesma frase de cada perfil no cadastro de usuários e nos botões da demonstração.
- **Tipos:** `pnpm api:tipos` a partir do `openapi.json` da branch da API, com o `ContaDeDemonstracao` renomeado no `tipos.ts`. O contrato novo traz também as rotas da gravação de cada resposta (ticket 30 da API), que já estavam na `develop` de lá e que o front ainda não usa.
- **Deploy na Vercel:** o `vercel.json` repassa o `/api` para a API da demonstração (https://fhdod-satisfacao-api-weld.vercel.app), sem cache no repasse, guarda os arquivos de `/assets` por um ano, como o Caddyfile, e manda o resto para o `index.html`. O `engines` aceita o Node 24, o mais novo da Vercel.
- **Testes:** cinco em `features/auth/api.test.ts`: a lista, o 404 que vira `null`, outro erro que chega à tela, a entrada com o corpo enviado e a conta indisponível.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| Os botões vêm da API, e não de uma lista no front | Quem decide se a entrada existe, e com quais contas, é a API ("O front nunca recalcula permissão"). No servidor do hospital, a API responde 404 e nada aparece, sem uma variável a mais no front |
| A seção fica acima do formulário | Quem abre o link da demonstração não tem conta: o caminho dele vem primeiro, e o formulário continua embaixo para quem tem |
| Cada botão diz o que o perfil faz e com quais setores entra | A pessoa escolhe o perfil pelo que quer testar, e entende por que o Gestor vê só dois setores |
| `staleTime: Infinity` e sem nova tentativa na lista | As contas não mudam durante a visita. Com a API fora do ar, a seção some e o formulário mostra o erro de sempre ao entrar |
| O `/api` repassado pelo `vercel.json` | O cookie do refresh é `SameSite=Strict` e só vale no mesmo site. O repasse faz o papel do Caddy: o front chama a API no próprio domínio, como no servidor |

## Ferramentas e skills usadas

- Claude Code, com o conector da Vercel e o navegador do app para testar o site publicado.

## Como foi verificado

- No site publicado: o login com os quatro botões (1366×768 e 375×812, sem rolagem horizontal); a entrada como Super Admin, com os indicadores; recarregar a página com a sessão de volta pelo cookie; o 409 ao desativar a conta da Marta, com a mensagem da API no aviso; sair e entrar como Gestor, com o menu e os setores dele; a pesquisa do Laboratório no celular, enviada (201); a TV de demonstração com os números.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (312 testes) e `pnpm build` na máquina.

## O que mudou em relação ao plano

- O plano do front não tinha uma entrada sem senha, e o `AGENTS.md` dizia que não havia atalhos de demonstração. Os atalhos antigos ficavam no front; este vem da API e só aparece onde ela o liga.

## Pendências e dúvidas

- A TV e o totem não têm botão próprio na seção: ficam nos links de Setores e de Telas de TV, no Super Admin, como no painel de verdade.

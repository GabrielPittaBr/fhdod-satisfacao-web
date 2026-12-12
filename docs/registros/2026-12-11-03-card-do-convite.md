# Card do convite no WhatsApp

11/12/2026 · Agente (Claude Code)

> Ticket [30](../tickets/30-card-do-convite.md), issue [#74](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/74). Depende do ticket 29 (#73), `done` na `develop`, e da arte do card, entregue pelo time. Vai junto com um PR da API que passa o endereço do site no build da imagem do front.
>
> O link do convite, colado no WhatsApp, deixa de aparecer com o título da pesquisa do paciente e ganha um card próprio: a imagem do envelope com os rostinhos, "Convite para o painel da FHDOD" e "Digite o código que você recebeu e crie a sua senha.".

## O que foi feito

- **A arte** (`src/assets/card-do-convite.png`): a que o time mandou, em 2400 × 1260, reduzida para 1200 × 630 e gravada em PNG sem perda, com 162 KB. A original tinha um canal de transparência, todo opaco; a reduzida saiu sem ele, para nenhum ponto transparente virar preto no tema escuro do WhatsApp.
- **`convite.html`:** segunda entrada do Vite, com o mesmo `main.tsx` e o mesmo `<body>` do `index.html`. Muda só o `<head>`: o título, a descrição e as tags `og:` (`type`, `site_name`, `locale` `pt_BR`, `title`, `description`, `url` e `image`, com o tipo, a largura, a altura e o texto alternativo). O `noindex` continua.
- **Plugin `cardDoConvite`** (`scripts/card-do-convite.ts`, ligado no `vite.config.ts`): no fim do build, depois de o Vite pôr o hash no nome da imagem, completa o `og:url` e o `og:image` com o endereço do site. O endereço vem do `SITE_URL` ou, na Vercel, do `VERCEL_PROJECT_PRODUCTION_URL`. Sem nenhum dos dois, o build avisa e o card sai sem a imagem e sem o `og:url`; um endereço com caminho, `?` ou `#` para o build; um sem `https` sai com aviso.
- **Quem serve o `convite.html` em `/convite`:** o `Caddyfile` (um `handle /convite` antes do resto, sem cache, como o `index.html`), o `vercel.json` (um `rewrite` antes do que manda tudo para o `index.html`) e o `public/_redirects` (Netlify e Cloudflare Pages). O `Dockerfile` recebe o `SITE_URL` como argumento do build.
- **Teste** (`tests/card-do-convite.test.ts`): as regras do endereço e da troca das tags, e um build de verdade, numa pasta temporária, que confere as tags do `convite.html`, o endereço completo e o tamanho da imagem, os mesmos scripts nas duas páginas e o `index.html` sem o card.
- **API:** o `infra/docker-compose.prod.yml` de lá passa o `CORS_ORIGIN` como `SITE_URL` no build do `caddy`, num PR ligado.
- **Docs:** `AGENTS.md`, README (a tabela do Caddy, o argumento do build, a demonstração e a hospedagem estática), plano do front e `.env.example`.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| Um `convite.html` só para o `/convite`, e não as tags no `index.html` | O critério do ticket: o paciente nunca vê o card do convite, e os outros endereços continuam com o título de hoje. Pôr as tags pelo React não adianta, porque o WhatsApp não roda o JavaScript |
| O domínio entra no build, pelo `SITE_URL` | O `og:url` e o `og:image` precisam do endereço completo, e o site é estático: não há servidor que monte o HTML a cada pedido. O Caddy poderia preencher o HTML na hora (`templates`), mas a Vercel não, e duas soluções para a mesma coisa seriam duas coisas para quebrar |
| Na imagem Docker, o `SITE_URL` é o `CORS_ORIGIN` da API | Já é obrigatório no servidor e já é o endereço do site com `https://`. Uma variável nova seria mais uma para esquecer ou deixar diferente. Quando o `CORS_ORIGIN` é uma lista, vale o primeiro endereço, o mesmo que a API usa como endereço do front no link da TV |
| Na Vercel, o `VERCEL_PROJECT_PRODUCTION_URL`, sem configurar nada | A Vercel passa ao build o domínio de produção do projeto (`fhdod-satisfacao.vercel.app`). O `SITE_URL`, se existir, vale mais |
| Sem o domínio, o build só avisa, e o card sai sem a imagem e sem o `og:url` | O critério do ticket ("sem o domínio, o build avisa"). O `pnpm build` da máquina e do CI continua funcionando, e um caminho sem domínio no `og:image` não vale: o WhatsApp o ignoraria |
| O endereço errado (com caminho, `?` ou `#`) para o build | O card sairia com um endereço que não é o do site, e ninguém perceberia até colar um convite |
| O plugin troca as tags no fim do build, e não na fonte | O Vite só põe o hash no nome da imagem depois dos ganchos do HTML. Trocar o HTML pronto no `generateBundle` com `order: 'post'` pega o nome final |
| A imagem é tratada pelo Vite, com hash no nome, e não fica em `public/` | O critério: arte nova, nome novo, para o WhatsApp não mostrar a antiga do cache. O Caddy e a Vercel já guardam `/assets/*` por um ano |
| PNG sem perda | Com 162 KB, cabe no limite de 300 KB do ticket sem os borrões do JPG em volta das letras. O PNG com 256 cores ficava com 64 KB, mas com faixas nos degradês dos rostinhos |
| `og:site_name` "Pesquisa de satisfação \| FHDOD" | É o nome do sistema que o funcionário vai ver na aba. O título do card é o do convite |

## Ferramentas e skills usadas

- Claude Code, lendo a issue, o ticket 29, o `Caddyfile`, o `vercel.json`, o compose de produção da API e o código do Vite 8 (como ele trata o `og:image` e quando põe o hash).
- Pillow, para reduzir a arte e comparar PNG e JPG.
- Docker, para gerar a imagem do front sozinha e pelo compose da API.
- O navegador do Claude Code, para abrir o `/convite#<token>` servido pelo Caddy.

## Como foi verificado

- **Testes:** 573 em 58 arquivos, todos passando, com `pnpm lint`, `pnpm typecheck` e `pnpm build`. O build do teste leva cerca de 1,5 s.
- **Imagem Docker com `--build-arg SITE_URL=https://pesquisa.exemplo.com.br`,** servida pelo Caddy na máquina:
  - `/convite` e `/convite.html` respondem o HTML do convite, com o card e `Cache-Control: no-cache`;
  - `/`, `/s/laboratorio`, `/avaliar`, `/totem`, `/tv`, `/login`, `/painel`, `/painel/usuarios` e `/convite/x` respondem o `index.html`, com o título de antes e sem o card;
  - a imagem do card responde `image/png`, 162.269 bytes, com o cache de um ano.
- **Pelo compose da API,** com um `CORS_ORIGIN` de dois endereços: o `convite.html` da imagem sai com `https://<primeiro endereço>/convite` e a imagem com o endereço completo.
- **No navegador,** `/convite#<token inventado>` servido pelo Caddy abre a página do código, sem erro no console, e a navegação para o `/login` funciona: é a mesma aplicação.

## O que mudou em relação ao plano

- **O teste no WhatsApp ficou para a revisão do PR.** Ele pede o site num endereço público com HTTPS e um celular com WhatsApp. A demonstração da Vercel só constrói a `main`, e este PR ainda não chegou lá; pôr esta branch no ar antes mudaria a demonstração inteira para o que está só na `develop`. Os prints entram no PR depois desse teste.
- **A arte não foi anexada na issue:** chegou pela conversa com o agente e entrou no repositório. O arquivo editável, se houver, continua com o time.
- Com duas entradas, o Vite junta o código comum num pedaço só, e o HTML passou a carregar esses pedaços com várias tags `<script type="module">` em vez de uma, com `modulepreload` para o resto. Os arquivos baixados são os mesmos, e o navegador os busca em paralelo dos dois jeitos.

## Pendências e dúvidas

- Colar um convite no WhatsApp do celular e no WhatsApp Web, com o site num endereço público com HTTPS, conferir o card nos temas claro e escuro e que o convite continua valendo depois. O WhatsApp guarda o card de cada endereço por um tempo: para ver uma arte nova, use outro convite.
- O PR da API (o `SITE_URL` no compose) entra junto com este. Sem ele, a imagem Docker sai com o aviso do build e o card sem a imagem.
- O card da pesquisa do paciente e do login ficam para outro ticket, com outra arte, pela mesma estrutura.

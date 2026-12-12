# 30 — Card do convite no WhatsApp

**Issue:** [#74](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/74). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** Quando o convite (ticket 29, #73) é colado no WhatsApp, o link ganha um card próprio: uma imagem feita para o convite, um título e uma frase. Antes, nenhum link do site tinha imagem no card, e todos levavam o mesmo título, "Pesquisa de satisfação | FHDOD", que é o da pesquisa do paciente.

O card é a primeira coisa que o funcionário vê, num link que chega pelo WhatsApp pedindo para criar uma senha. Se parecer genérico, parece golpe. Por isso a arte veio antes: ela fala em nome do hospital e passou pelo time.

**Bloqueado por:**

- O design (`src/assets/card-do-convite.png`), entregue pelo time em 11/12/2026.
- 29 — Convite de usuário: mensagem pronta para o WhatsApp e criação da senha pelo link (#73), `done`.

**Status:** in-progress

**O design**

- [x] 1200 × 630 px, em PNG, com 162 KB (menos de 300 KB; o limite do WhatsApp é 600 KB).
- [x] Tudo o que importa dentro do quadrado central de 630 × 630 px; as laterais só com os desenhos de fundo.
- [x] Frase principal "Seu convite para o painel", o maior texto da arte; "Pesquisa de satisfação", menor.
- [x] Um envelope aberto com os rostinhos da escala de 1 a 5 saindo dele, e o logo da FHDOD pequeno, como assinatura.
- [x] Lexend, verde-petróleo `#0A6C6C`, azul-marinho `#12303F` nos textos e fundo claro `#F3F8F7`. O vermelho só no logo.
- [x] Sem nome, e-mail, código, prazo, cargo, botão falso, "urgente", cadeado, foto de paciente ou endereço do site.
- [x] Título "Convite para o painel da FHDOD" e descrição "Digite o código que você recebeu e crie a sua senha." (52 caracteres).
- [ ] A imagem final anexada num comentário da issue, com o link do arquivo editável, se houver.

**Critérios de aceite:**

- [x] O endereço `/convite` responde com um HTML próprio, com `og:title`, `og:description`, `og:url`, `og:image` (com largura, altura e texto alternativo), `og:type`, `og:site_name` e `og:locale` `pt_BR` no `<head>`. O WhatsApp não roda o JavaScript do site: as tags vêm prontas do servidor.
- [x] A página continua sendo a mesma aplicação: uma segunda entrada do Vite (`convite.html`) com o mesmo `main.tsx`. O Caddy e a Vercel servem esse arquivo em `/convite`, antes da regra que manda tudo para o `index.html`.
- [x] `og:image` e `og:url` são endereços completos, com `https` e o domínio de onde o site está, no servidor do hospital e na demonstração. O domínio vem do ambiente (`SITE_URL`; na Vercel, `VERCEL_PROJECT_PRODUCTION_URL`), nunca fixo no código nem numa variável `VITE_`. O `infra/docker-compose.prod.yml` da API passa o `CORS_ORIGIN` no build da imagem, num PR ligado. Sem o domínio, o build avisa.
- [x] O `og:url` é só `https://<domínio>/convite`. O que vem depois do `#` não chega ao servidor, então o card é igual para todos e não mostra nada da pessoa.
- [x] O nome do arquivo da imagem muda quando a arte muda (o hash do Vite), para quem guardou a versão antiga em cache receber a nova.
- [x] Os outros endereços (`/`, `/s/...`, `/avaliar`, `/totem`, `/tv`, `/login` e `/painel`) continuam com o `index.html` de hoje: o paciente nunca vê o card do convite. O `noindex` continua em todas as páginas.
- [x] Teste no build: o `dist/convite.html` tem as tags, com o endereço completo da imagem, a imagem existe e tem menos de 300 KB, e o `index.html` não tem o card do convite.
- [ ] Conferido num link público com HTTPS, colando o convite no WhatsApp do celular e no WhatsApp Web, com prints no PR. O convite continua valendo depois de o card aparecer.
- [x] `AGENTS.md`, README e plano do front atualizados. `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

Requisitos do WhatsApp para o card: [Link previews, na documentação da Meta](https://developers.facebook.com/docs/whatsapp/link-previews).

**Fora deste ticket:**

- **Card da pesquisa do paciente** (`/avaliar` e `/s/:setor`) e do login. A mesma estrutura serve depois, com outra arte.
- **Imagem com o nome da pessoa**: o servidor teria de receber o token, o que o convite evita de propósito.

**Branch:** `feat/30-card-do-convite`, criada a partir da `develop` atualizada. O PR volta para a `develop`.

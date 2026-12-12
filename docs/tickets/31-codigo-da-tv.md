# 31 — Ativar a TV pelo código de 6 números, com o guia de ajuda atualizado

**Issue:** [#75](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/75). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** Pôr uma TV no ar passa a ser: abrir `/tv` no navegador dela e digitar os 6 números que o painel mostrou. Não é mais preciso levar o link até o aparelho.

São três partes: a tela do código, na TV; o código em Telas de TV, no painel; e o **guia de ajuda**, que hoje ensina o caminho do link e precisa ser reescrito junto. As rotas e as regras de segurança são do ticket 37 da API (GabrielPittaBr/fhdod-satisfacao-api#79). O endereço curto e o teste numa TV do hospital são o ticket 38 de lá (GabrielPittaBr/fhdod-satisfacao-api#80), e este aqui não espera por ele.

Junto com o ticket, a pedido do time, entrou uma quarta parte, que antes estava em "Fora deste ticket": **a tela da TV funcionar também nas TVs com navegador antigo**, de um jeito simples.

**Bloqueado por:** API 37 — TV Wall: código de 6 números para ativar a tela ([GabrielPittaBr/fhdod-satisfacao-api#79](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/79)), `done` na `develop` de lá.

**Status:** in-progress (falta a conferência num Chromium antigo: ver o [registro](../registros/2026-12-12-02-codigo-da-tv.md))

**Critérios de aceite:**

**Na TV, em `/tv`**

- [x] Sem token no endereço e sem acesso guardado, `/tv` mostra a tela do código, no lugar de "Esta tela não está ativa": o logo, "Digite o código de 6 números", uma frase dizendo que ele aparece no painel, em Telas de TV, e seis casas grandes, que se leem de longe.
- [x] **Dá para digitar só com o controle remoto.** A tela tem um teclado próprio, de 0 a 9 e "Apagar", que funciona com as setas e o OK, com o foco bem visível, e também com o ponteiro do controle. As teclas de número do controle e de um teclado ligado à TV valem igual. O teclado do sistema da TV não abre por cima.
- [x] No sexto número, o código é enviado sozinho. Aceito, os indicadores aparecem no lugar, sem recarregar, e a TV entra em tela cheia sem outro toque, quando o navegador deixa.
- [x] Código errado ou vencido, limite de tentativas e falta de internet têm cada um a sua mensagem, com o que fazer. No código errado, as casas esvaziam para digitar de novo; sem internet, os números ficam, com "Tentar de novo".
- [x] **A TV não pede o código de novo** ao recarregar, ao desligar e ligar ou ao voltar a `/tv`. Para isso, o token da ativação fica no `localStorage`, numa chave só, lida e gravada apenas pela feature `tv-wall`. Se o navegador não deixar gravar, a TV funciona até ser fechada.
- [x] O token não aparece no endereço (continua `/tv`), na tela nem no `console`.
- [x] Tela recusada pela API (desativada, excluída ou com o acesso trocado para outra TV): "Esta tela não está ativa", com o motivo provável e o botão "Digitar outro código", que esquece o acesso guardado. Enquanto ninguém toca, a TV continua tentando: se a tela for ativada de novo no painel, volta sozinha.
- [x] O link `/tv#<token>` abre como hoje e vale mais que o acesso guardado, sem apagá-lo.

**No painel, em Telas de TV**

- [x] Ao criar a tela, a janela do código toma o lugar da janela do link: **1. Abra na TV**, com o endereço escrito sem o `https://` (o do próprio site, `<endereço>/tv`); **2. Digite o código**, com os 6 números em destaque, em dois grupos de três, e até que horas ele vale, no horário de Brasília.
- [x] "Copiar instruções" copia um texto pronto para mandar a quem vai instalar a TV, com o endereço, o código e o prazo. O texto é montado numa função própria, com teste.
- [x] O link continua disponível na mesma janela, em segundo plano, para quem prefere abri-lo direto num computador ligado à TV. A janela diz para usar um ou outro: digitado o código, o link deixa de abrir.
- [x] "Gerar código" aparece em cada tela ativa e abre a mesma janela, sem o link. Se a tela já foi aberta alguma vez, a janela avisa que, quando o código for digitado, a TV que usa essa tela hoje para de mostrar os números.
- [x] A lista mostra o código pendente: "Código gerado, vale até 18:40". Ele some sozinho quando a TV entra ou quando vence, com a atualização automática que a lista já tem.
- [x] Os textos da página e da confirmação de excluir deixam de mandar excluir a tela quando o link vaza ou se perde: agora basta gerar outro código e usá-lo.

**Guia de ajuda**

- [x] **"Como colocar a TV no ar"** (`/painel/ajuda#tv`) reescrita com o caminho novo: criar a tela, abrir o endereço curto na TV, digitar o código, conferir o "Último acesso". O endereço aparece escrito, o mesmo que a janela mostra.
- [x] Responde ao que costuma dar errado: o código venceu ou não foi aceito; a TV voltou a pedir o código (o navegador apagou os dados); trocar a TV por outro aparelho; o link ou o código foi parar em mãos erradas; "Esta tela não está ativa".
- [x] As dicas mudam com o resto: o computador em modo quiosque abre só `/tv` e guarda o acesso, e sai a dica do teclado USB para digitar o link de mais de 60 caracteres. O link vira a alternativa, e não o passo a passo.
- [x] Os mesmos passos, sem versão antiga sobrando, na janela do código, em "Como colocar na TV" e em "Colocar a TV no ar", no README. Uma busca por "link da TV" e "Copie o link" confirma.

**TVs com navegador antigo** (pedido junto com o ticket)

- [x] A tela da TV (o código e os indicadores) abre e funciona com o controle nos navegadores das TVs desde 2018: Chromium 53 (LG webOS 4) e mais novos, como o Chromium 56 das Samsung de 2018. Abaixo disso o navegador não tem variáveis de CSS, a base do Tailwind 4.
- [x] O jeito é simples e fica no build, sem uma segunda versão das telas: os navegadores ficam numa lista só (`browserslist`, no `package.json`); o `@vitejs/plugin-legacy` gera uma versão do JavaScript só para os navegadores antigos, com o que falta neles, e os novos continuam baixando a de hoje; o CSS sai sem o que os antigos descartam por inteiro (camadas, media queries com `>=`, aninhamento e propriedades lógicas).
- [x] As duas telas da TV não dependem do que não tem como ser traduzido para os navegadores antigos: grid, `gap` no flex, `:focus-visible`, `:is()` e `:where()`, `clamp()` e `min()` sem alternativa e tela cheia só sem prefixo.
- [ ] Conferido num Chromium antigo de verdade, o mesmo motor das TVs: a tela do código e a dos indicadores, com as setas, o OK e os números.
- [x] Um teste do build impede a volta do que quebra os navegadores antigos.

**Geral**

- [x] Registro de ações com o nome da ação nova (`geracao_de_codigo_de_tela_de_tv`), sem o código.
- [x] Tipos da API regenerados (`pnpm api:tipos`). Testes do `api.ts`, da tela do código (pelo teclado da tela, pelas setas e pelos números), de cada erro, do acesso guardado, do link antigo, do botão "Digitar outro código", da janela e do texto copiado.
- [x] Conferido de ponta a ponta com a API de verdade: criar a tela, digitar o código em outro navegador, recarregar, desativar, ativar de novo e trocar de aparelho.
- [x] A tela do código funciona em 1280×720, 1920×1080 e 3840×2160, sem cortar nada. As do painel, em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado. Os erros são anunciados ao leitor de tela, com o foco no lugar certo, e tudo passa pela revisão da skill `web-design-guidelines`.
- [x] `AGENTS.md`, README e plano do front atualizados. `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`, com prints no PR.

**Uma regra do projeto muda:** o `AGENTS.md` diz que o front não guarda nada no `localStorage`. O acesso da TV passa a ser a **única exceção**, escrita lá com o motivo: sem ele, a TV pediria um código novo a cada manhã, e só o Super Admin gera códigos. O token só lê os números gerais que a TV já mostra, e o painel o cancela a qualquer momento. A regra da pesquisa não muda: nada do que o paciente responde fica no navegador.

**Fora deste ticket:**

- **O teste numa TV do hospital**, que continua no ticket 38 da API. Este ticket confere num Chromium antigo, o mesmo motor, mas não num aparelho.
- **QR Code na tela do código**, para digitar pelo celular.
- **Mudar as visões da TV.**

**Branch:** `feat/31-codigo-da-tv`, criada a partir da `develop` atualizada. O PR volta para a `develop`.

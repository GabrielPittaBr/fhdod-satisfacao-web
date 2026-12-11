# Convite de usuário: mensagem pronta para o WhatsApp e criação da senha pelo link

11/12/2026 · Agente (Claude Code)

> Ticket [29](../tickets/29-convite-de-usuario.md), issue [#73](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/73). Depende do ticket 36 da API ([GabrielPittaBr/fhdod-satisfacao-api#78](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/78), PR #83 de lá), `done` na `develop` de lá.
>
> Chamar alguém para o painel passa a ser: criar o usuário, copiar a mensagem, colar no WhatsApp e passar o código. A pessoa abre o link, digita o código, cria a senha e já entra. A senha provisória fica só no "Redefinir senha".

## O que foi feito

- **Janela do convite** (`features/usuarios/components/JanelaDoConvite.tsx`): abre depois de "Criar usuário" e de "Gerar novo convite", no lugar da janela da senha provisória. Dois passos: **1. Mande a mensagem**, com a prévia e "Copiar mensagem", e **2. Passe o código**, com os 6 números em destaque, "Copiar código" e a frase de por que ele vai separado. Avisa que o link e o código não aparecem de novo, e mantém o aviso dos setores que não foram salvos.
- **A mensagem** (`mensagemDoConvite`, em `features/usuarios/convite.ts`): o primeiro nome de quem recebe, o nome de quem está logado, o link sozinho na linha e o prazo no horário de Brasília. Sem código, e-mail, perfil nem setores. O link sai do `linkDoConvite` (`lib/links.ts`), com o token depois do `#`.
- **Selos da lista** (`seloDaSenha`): "Convite pendente, vale até 13/12 às 18:40", "Convite vencido" e "Convite bloqueado por códigos errados", estes dois em âmbar; "Com senha provisória" para quem tem `trocarSenha` sem convite.
- **"Gerar novo convite"** nas contas ativas que ainda não criaram a senha (`podeGerarConvite`), com a confirmação: o link anterior, ou a senha provisória, deixa de valer.
- **Página `/convite`** (`features/auth/pages/ConvitePage.tsx` e `components/PassosDoConvite.tsx`): rota pública, carregada sob demanda. Sem o token, avisa que o link chegou incompleto. O código primeiro, num campo só, com o teclado de números e o `one-time-code`, aceitando colar com espaço ou hífen; abrir a página não chama a API. Depois do código certo, "Olá, Ana", o e-mail que será o login e os campos do primeiro acesso (`CamposDaNovaSenha`, agora exportado), com o e-mail escondido para o gerenciador de senhas. "Criar senha e entrar" leva ao `/painel` trocando o endereço no histórico.
- **Erros** (`erroDoConvite`, em `features/auth/convite.ts`): o código errado no campo, com as tentativas que restam; o convite que não vale mais troca o formulário pelo aviso; o limite de tentativas, a falta de internet e a API fora do ar ficam num aviso que deixa tentar de novo. Se o convite vence entre o código e a senha, a página diz até quando ele valia.
- **API** (`features/auth/api.ts` e `features/usuarios/api.ts`): `conferirConvite`, `aceitarConvite` e `gerarConvite`; `criarUsuario` devolve o convite. O aceite esquece a sessão que estava aberta na aba e o cache, e abre a nova.
- **Registro de ações:** "Gerou um convite para o usuário" e "Criou a própria senha pelo convite" nos grupos Usuários e Acesso ao painel do filtro.
- **Tipos do contrato:** `schema.d.ts` gerado de novo, do `openapi.json` da `develop` da API (`1b43fdc`). Veio junto o ticket 35 de lá (limites de nota e textos), e os seis campos novos ganharam nome em "O que mudou"; a tela deles é o ticket 28 (#72).
- **Ajuda:** "Primeiro acesso" explica o convite; quem gerencia usuários ganha "Convidar alguém", com o passo a passo; a senha provisória fica em "Esqueceu a senha?".
- **Docs:** `AGENTS.md` (o token do convite também aparece num endereço, depois do `#`), README e plano do front.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| O código e o token só existem no estado da janela e da página | O ticket e o `AGENTS.md`: nada no `localStorage`, no `sessionStorage`, no console ou na query string. Fechou a janela ou recarregou a página, some |
| O link usa o endereço de onde o painel está aberto (`window.location.origin`) | É o mesmo jeito dos links da pesquisa e da TV: na demonstração da Vercel, a mensagem leva o endereço da Vercel; no hospital, o do hospital. Nenhum endereço fica escrito no código nem em configuração |
| O código fica fora da mensagem, com a frase de por que | Quem pegar só a conversa, ou um encaminhamento, não entra: precisa das duas coisas. A frase é a do ticket |
| O campo do código guarda só números, até 6 (`codigoDigitado`) | A pessoa cola "123 456" ou "123-456" da conversa. Com o `maxLength`, o espaço cortaria o último número |
| O código incompleto avisa no campo, sem chamar a API | Um envio com 5 números gastaria uma das 5 tentativas do convite à toa |
| O convite que não vale mais troca o formulário pelo aviso | Tentar de novo não adianta: a API responde o mesmo 404. O aviso diz o que fazer, com a mensagem dela |
| O convite que vence entre os dois passos ganha uma explicação daqui | A API dá o mesmo 404 para qualquer convite que não vale. Com o prazo que o código devolveu, a página sabe que foi o tempo e diz até quando valia |
| O título de cada passo recebe o foco quando o passo muda; o erro do código leva o foco ao campo | Quem usa leitor de tela ouve a mudança ("Olá, Ana") e o erro, que o campo descreve pelo `aria-describedby` |
| Se o `/auth/me` falhar depois do aceite, a página segue para o `/painel` | A senha já foi criada e o convite foi gasto. O cookie do refresh chegou, e o painel recupera a sessão por ele, em vez de mostrar um erro sem saída |
| Os selos de convite vencido e bloqueado são âmbar | São os dois em que alguém precisa agir, gerando outro convite. Âmbar é a cor dos avisos; nada de vermelho |
| Outro link aberto na mesma aba recomeça a página (`key` com o token) | Só muda o que vem depois do `#`, e o navegador não recarrega: quem via "Este convite não vale mais" e colava o link novo continuava no aviso do antigo |
| As duas chamadas do convite usam `networkMode: 'always'` | Com o celular offline, o TanStack Query seguraria o pedido, e o botão ficaria em "Conferindo…" sem aviso. É o mesmo cuidado das exportações |
| Os campos ficam numa região `aria-live` | Quem envia com Enter já está com o foco no campo: sem mudança de foco, o leitor de tela não teria motivo para ler o erro |
| Ao fechar a janela do convite, o foco volta ao "Novo usuário" ou ao "Gerar novo convite" | Regra do `AGENTS.md`. A janela abre depois que outra fecha, então a página guarda o botão que começou a ação |
| "Redefinir senha" continua igual | Fora do ticket. A Ajuda diz que a senha provisória é só para quem esqueceu |

## Ferramentas e skills usadas

- Claude Code, lendo a issue, o ticket 36 da API, o `openapi.json` da `develop` de lá e as telas que o painel já tem (a senha provisória, o primeiro acesso e o link da TV).
- `pnpm api:tipos`, com o `openapi.json` do clone da API ao lado.
- Skill `web-design-guidelines`, nas telas do convite: a janela ganhou o `overscroll-contain` das outras janelas do painel.
- Testes com o `renderToStaticMarkup` e a API de mentira, como os do projeto.

## Como foi verificado

- **Testes:** 556 em 57 arquivos, todos passando, com `pnpm lint`, `pnpm typecheck` e `pnpm build`. Os novos cobrem o `api.ts` dos dois lados (criar, gerar outro convite, conferir, aceitar, o 409 de quem já tem senha, cada erro e a sessão de antes esquecida), a mensagem, os selos, a janela, os dois passos, o link sem token e o mapa dos erros.
- **No build,** a página do convite sai num pedaço próprio (`ConvitePage`, 5 kB), que só baixa em `/convite`.

- **No navegador, com a API de verdade** (a `develop` de lá, com o `pnpm db:demo` num banco separado), em 1366×768 e 360×740:
  - criar o usuário, copiar a mensagem e o código, abrir o link, errar e acertar o código, criar a senha e cair no `/painel`; o "Voltar" não cai no convite, e nada fica no `localStorage` nem no `sessionStorage`;
  - cada erro: código incompleto e errado, bloqueio depois de cinco, convite usado, vencido entre os dois passos, limite de tentativas, sem internet nos dois passos e link sem token;
  - os selos da lista, "Gerar novo convite", o registro de ações e a Ajuda;
  - o painel aberto em dois endereços: a mensagem leva o endereço de cada um;
  - sem rolagem horizontal, também com o texto em 130%, e com o teclado.
- **Esse teste achou quatro defeitos, corrigidos aqui:** o link comprido alargava a janela do convite e escondia o "Pronto"; sem internet, a página ficava em "Conferindo…"; um link novo na mesma aba continuava no aviso do antigo; e o foco se perdia ao fechar a janela.

## O que mudou em relação ao plano

- Três critérios do ticket continuam abertos, cada um por uma parte:
  - **o WhatsApp:** falta colar a mensagem numa conversa e abrir o link num celular, com o site num endereço público. O resto do caminho foi conferido com a API de verdade;
  - **o leitor de tela e o toque:** o foco e os anúncios foram conferidos na página, mas não com um leitor de tela nem num aparelho de verdade;
  - **os prints no PR.**
- O aviso dos setores que não foram salvos trocou "Depois de anotar a senha" por "Depois de mandar o convite", porque não há mais senha para anotar.

## Pendências e dúvidas

- Os três pontos acima ficam para a revisão do PR.
- O link leva o endereço em que o painel está aberto: no hospital, quem convida precisa abrir o painel pelo endereço que os celulares também abrem, e não por um IP interno.
- O login e os outros formulários do painel também esperam a conexão voltar, sem aviso, quando o aparelho está offline. É de antes deste ticket.
- O card do link no WhatsApp é o ticket 30 (#74). Até lá, o WhatsApp mostra o título da página.

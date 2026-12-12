<div align="center">

<img src="assets/img/logo.png" alt="FHDOD — Fundação Hospitalar Dr. Oswaldo Diesel" width="240">

<h1>Sistema de Satisfação Hospitalar · Front-end</h1>

<p><b>A pesquisa do paciente, o painel da gestão e a TV Wall da FHDOD.</b></p>

<p>
<img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19">
<img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6">
<img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8">
<img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
<img src="https://img.shields.io/badge/shadcn%2Fui-componentes-000000?style=for-the-badge&logo=shadcnui&logoColor=white" alt="shadcn/ui">
<img src="https://img.shields.io/badge/TanStack_Query-5-FF4154?style=for-the-badge&logo=reactquery&logoColor=white" alt="TanStack Query 5">
<img src="https://img.shields.io/badge/React_Router-8-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white" alt="React Router 8">
<img src="https://img.shields.io/badge/React_Hook_Form-7-EC5990?style=for-the-badge&logo=reacthookform&logoColor=white" alt="React Hook Form 7">
<img src="https://img.shields.io/badge/Zod-4-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod 4">
<img src="https://img.shields.io/badge/Vitest-5-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest 5">
<img src="https://img.shields.io/badge/Caddy-HTTPS-1F88C0?style=for-the-badge&logo=caddy&logoColor=white" alt="Caddy com HTTPS">
<img src="https://img.shields.io/badge/Docker-imagem-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Imagem Docker">
<img src="https://img.shields.io/badge/pnpm-12-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm 12">
</p>

<p>
<a href="https://github.com/GabrielPittaBr/fhdod-satisfacao-web/actions/workflows/ci.yml"><img src="https://github.com/GabrielPittaBr/fhdod-satisfacao-web/actions/workflows/ci.yml/badge.svg?branch=develop" alt="CI da develop"></a>
<a href="https://www.conventionalcommits.org/pt-br/"><img src="https://img.shields.io/badge/commits-convencionais-FE5196?logo=conventionalcommits&logoColor=white" alt="Conventional Commits"></a>
<a href="https://github.com/GabrielPittaBr/fhdod-satisfacao-api/tree/develop"><img src="https://img.shields.io/badge/API-fhdod--satisfacao--api-0A6C6C?logo=github&logoColor=white" alt="Repositório da API"></a>
</p>

<p>
<a href="#-sobre">Sobre</a> ·
<a href="#-como-funciona">Como funciona</a> ·
<a href="#-como-rodar">Como rodar</a> ·
<a href="#-imagem-docker">Imagem Docker</a> ·
<a href="#-documentação">Documentação</a>
</p>

</div>

---

## ✨ Sobre

O paciente avalia o atendimento pelo celular, lendo o QR Code do setor, ou pelo totem, sem login. A gestão acompanha os indicadores, as respostas e os pedidos de retorno no painel, e a TV da recepção mostra os números dos últimos 30 dias. **Este repositório é o front-end**, um site estático em React; tudo o que ele mostra vem da [API](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/tree/develop).

<table>
  <tr>
    <td align="center" rowspan="2">
      <img src="docs/imagens/pesquisa.png" alt="Pesquisa no celular: Como foi o seu atendimento?, com os rostinhos de 1 a 5" width="260"><br>
      <sub><b>📱 Pesquisa</b> no celular e no totem</sub>
    </td>
    <td align="center">
      <img src="docs/imagens/painel.png" alt="Painel: indicadores de satisfação, com o NPS do período e o NPS por setor" width="500"><br>
      <sub><b>📊 Painel</b> da gestão</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/imagens/tv.png" alt="TV Wall: o NPS dos últimos 30 dias, a média das notas de 1 a 5 e o QR Code da pesquisa geral" width="500"><br>
      <sub><b>📺 TV Wall</b> da recepção</sub>
    </td>
  </tr>
</table>

| | Área | Para quem | O que faz |
| :---: | --- | --- | --- |
| 📱 | **Pesquisa** | O paciente, no celular, no tablet e no totem | Pelo QR Code do setor ou pelo link geral (`/avaliar`), em que a pessoa escolhe os setores. Os rostinhos de 1 a 5, com o motivo da nota ruim opcional, e a nota de 0 a 10, com comentário e telefone para retorno opcionais. No motivo e no comentário, frases prontas para tocar em vez de escrever. Cada resposta é gravada na hora: quem para no meio já deixou as respostas que deu. No totem, o de um setor (`/totem/<setor>`) ou o de todos (`/totem`), reinicia sozinha para o próximo paciente |
| 📊 | **Painel** | A gestão, no computador e no celular | Indicadores em seções (visão geral, desempenho, comparação entre setores e comentários), com ajuda em cada um; respostas, pedidos de retorno (assumir, registrar as ligações e encerrar), cadastros, usuários, escalas (a planilha do hospital e quem estava no plantão de cada avaliação), telas de TV, exportações, o registro de ações (quem fez o quê e quando) e as configurações (os tempos do totem, os limites de nota baixa, até qual nota perguntar o motivo e o tamanho dos textos). O menu de cada perfil fica em grupos (Resultados, Pesquisa e Administração), com a Ajuda no fim |
| 📺 | **TV Wall** | A recepção, numa TV em tela cheia | Os números dos últimos 30 dias em três visões que se leem de longe, sem ninguém tocar na tela, renovados a cada 30 segundos e sem nenhum dado pessoal. Ao lado delas, parado, o QR Code da pesquisa geral, para quem espera avaliar o atendimento pelo celular |
| ♿ | **Acessibilidade** | Quem usa a pesquisa, o login e o painel | O menu "Acessibilidade" no topo, com o tamanho do texto em quatro níveis (para diminuir ou aumentar) e a tradução para Libras pelo VLibras, do governo federal |

## 🧭 Como funciona

```mermaid
flowchart LR
    telas["🖥️ Telas e hooks<br/>TanStack Query"] --> apits["api.ts<br/>de cada assunto"] --> cliente["Cliente HTTP<br/>openapi-fetch"]
    cliente -- "/api, no mesmo domínio<br/>(Caddy ou pnpm dev)" --> api["⚙️ API"]
    contrato[("openapi.json<br/>da API")] -. "pnpm api:tipos" .-> tipos["schema.d.ts<br/>tipos gerados"] -.-> cliente
```

- **Tudo vem da API.** O front não tem dados simulados: para ter o que mostrar, a API precisa estar no ar, de preferência com os dados de demonstração dela.
- **Quem decide é a API.** O front não calcula a classificação da nota, o NPS nem as permissões: só exibe o que chega pronto.
- **Os tipos vêm do contrato.** O `pnpm api:tipos` gera o `schema.d.ts` a partir do `openapi.json` da API, e o TypeScript confere cada chamada.
- **Cada resposta é gravada na hora**, em segundo plano, sem o paciente esperar. A nota de 0 a 10 conclui a avaliação; quem para antes dela aparece no painel com o selo "Parou antes da nota de 0 a 10", e as notas de 1 a 5 dessa pessoa contam nas médias, mas não no NPS.
- **Nada da pesquisa fica no navegador**, nem a chave e o token da avaliação: no totem, o próximo paciente não vê nada do anterior.

## ▲ Demonstração pública

Para testar sem instalar nada: **https://fhdod-satisfacao.vercel.app**, com os dados inventados da demonstração da API.

- **Painel:** no login, "Testar sem senha" tem um botão por perfil (Super Admin, Gestor de setor, Ouvidoria e Visualizador), que entra sem pedir a senha. As contas de demonstração não podem ser alteradas; para testar o cadastro de usuários, crie outra conta.
- **Paciente:** https://fhdod-satisfacao.vercel.app/avaliar (a pesquisa geral) ou o link de um setor, como https://fhdod-satisfacao.vercel.app/s/laboratorio.
- **TV:** https://fhdod-satisfacao.vercel.app/tv#demo-recepcao-fhdod.

O site e a API ficam na Vercel, e o banco, no Supabase. O `vercel.json` repassa o `/api` para a API, como o Caddy faz no servidor, e serve o `convite.html` em `/convite`. O card do convite no WhatsApp leva o domínio de produção do projeto (`VERCEL_PROJECT_PRODUCTION_URL`, que a Vercel passa ao build), sem configurar nada. A entrada sem senha só existe na demonstração: quem a liga é a API (`DEMO_LOGIN_ENABLED`, no README de lá, em "Demonstração pública na Vercel").

## 🚀 Como rodar

| Precisa de | Versão | Para conferir |
| --- | --- | --- |
| Node.js | 26 (fica no `.nvmrc`, a mesma da API) | `node --version` |
| pnpm | 12 (`npm install --global pnpm@12`, se não tiver) | `pnpm --version` |
| Docker | para o banco da API | `docker compose version` |

**1. Os dois repositórios lado a lado.** O front lê o contrato da API na pasta ao lado:

```bash
git clone -b develop https://github.com/GabrielPittaBr/fhdod-satisfacao-api.git
git clone -b develop https://github.com/GabrielPittaBr/fhdod-satisfacao-web.git
```

**2. A API, com os dados de demonstração.** Na pasta dela (o passo a passo completo está no [README da API](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/blob/develop/README.md#-rodar-localmente)):

```bash
cd fhdod-satisfacao-api
pnpm install && cp .env.example .env
docker compose up -d                  # PostgreSQL de desenvolvimento e de teste
pnpm db:deploy && pnpm db:seed        # as tabelas, as categorias, os turnos e o Super Admin
DEMO_CONFIRM=satisfacao pnpm db:demo  # os dados de demonstração
pnpm dev                              # API em http://localhost:3333
```

**3. O front**, em outro terminal:

```bash
cd fhdod-satisfacao-web
pnpm install   # dependências e hooks do Git
pnpm dev       # front em http://localhost:5173
```

O `pnpm dev` repassa tudo o que começa com `/api` para a API em `http://localhost:3333`, como o Caddy faz no servidor: o front chama a API sempre no mesmo endereço do site, sem CORS no caminho.

> [!NOTE]
> No PowerShell, o `db:demo` é `$env:DEMO_CONFIRM='satisfacao'; pnpm db:demo; Remove-Item Env:DEMO_CONFIRM`. Com a API no ar, <http://localhost:3333/api/health> responde `{"data":{"status":"ok","banco":"ok"}}`.

### 🗺️ Endereços

| Endereço | O que abre |
| --- | --- |
| <http://localhost:5173/login> | O painel: entre com uma das contas abaixo |
| <http://localhost:5173/painel/ajuda> | A Ajuda do painel, para todos os perfis: o menu, os indicadores, a pesquisa, a senha, as escalas, como colocar a TV no ar, o registro de ações e o contato de quem desenvolveu o sistema |
| <http://localhost:5173/painel/perguntas> | As perguntas da pesquisa, com a escolha do setor no topo; o setor escolhido fica no endereço (`/painel/perguntas?setor=1`). O Super Admin escolhe entre todos os setores, e o gestor, entre os seus. O endereço de antes, `/painel/setores/1/perguntas`, leva à página nova. Os setores, os QR Codes e o link geral ficam em `/painel/setores`, só para o Super Admin |
| <http://localhost:5173/painel/auditoria> | O registro de ações, no grupo Administração do menu: quem fez o quê no painel e quando, com o antes e o depois de cada mudança. O Super Admin vê tudo, com o IP; o Gestor, as ações das pessoas dos seus setores |
| <http://localhost:5173/painel/configuracoes> | As configurações do hospital inteiro, no grupo Administração do menu (só o Super Admin): quanto tempo o agradecimento fica na tela do totem e quanto tempo o aparelho espera sem ninguém tocar; quais notas contam como baixas e baixíssimas, até qual nota a pesquisa pergunta o que não foi bom e quanto o paciente pode escrever. As notas e os textos mexem nas avaliações: a tela avisa em destaque e confirma antes de mudar um limite. Cada totem passa a usar os tempos novos quando recomeça, e os limites novos valem para as avaliações que começarem depois de salvar |
| <http://localhost:5173/painel/escalas> | As escalas, no grupo Administração do menu (o Super Admin e o Gestor): o envio da planilha de escala, a prévia com as mudanças propostas, a confirmação e as escalas importadas, com o modelo da planilha para baixar. Com a escala, o detalhe de cada avaliação, em Respostas, mostra quem estava no plantão. Para testar, as planilhas de `../fhdod-satisfacao-api/docs/modelos/` têm só nomes inventados |
| <http://localhost:5173/painel/categorias> e <http://localhost:5173/painel/turnos> | As categorias e os turnos, cada um na sua página, no grupo Pesquisa do menu (só o Super Admin). O endereço de antes, `/painel/cadastros`, leva às categorias |
| <http://localhost:5173/avaliar> | A pesquisa geral, no lugar do link do Google Forms: a pessoa escolhe os setores e responde só as perguntas deles |
| <http://localhost:5173/s/pronto-atendimento> | A pesquisa do setor, para onde o QR Code leva |
| <http://localhost:5173/totem/pronto-atendimento> | A mesma pesquisa no modo totem, para o aparelho de um setor |
| <http://localhost:5173/totem> | A pesquisa geral no modo totem, para o aparelho do hospital que atende todos os setores. Nos aparelhos do hospital, abra sempre um link de totem: o `/avaliar` e o `/s/...` não recomeçam sozinhos |
| <http://localhost:5173/tv> | O endereço da TV: abre a tela do código de 6 números, para digitar com o controle remoto. Depois de digitado, a TV guarda o acesso e volta direto para os números |
| <http://localhost:5173/tv#demo-recepcao-fhdod> | A TV Wall da tela de demonstração, pelo link |
| `/tv#demo-corredor-desativada` | Uma tela desativada: mostra que a tela não está ativa, com "Digitar outro código" |
| `/convite#<token>` | Onde quem foi convidado cria a própria senha. O link sai da janela do convite, em "Usuários"; sem o token, a página diz que o link chegou incompleto. É a única página com HTML próprio, o `convite.html`, que traz o card do link no WhatsApp (ticket 30) |
| `/s/<setor>` de um setor desativado ou que não existe | A mensagem de pesquisa indisponível |

As contas de demonstração são as do README da API, uma de cada perfil. No primeiro acesso, o painel pede uma senha nova antes de abrir: só a nova e a confirmação, porque a provisória acabou de ser digitada no login. A entrada com a senha provisória vale por 30 minutos.

| Conta | Perfil | Senha na sua máquina |
| --- | --- | --- |
| `admin@fhdod.example` | Super Admin | `admin-demo-2026` |
| `marta@fhdod.example` | Gestor do Pronto Atendimento e da Internação | `gestor-demo-2026` |
| `renata@fhdod.example` | Ouvidoria | `ouvidoria-demo-2026` |
| `diego@fhdod.example` | Visualizador do Raio-X | `leitura-demo-2026` |
| `luana@fhdod.example` | Gestor do Laboratório, no primeiro acesso | `provisoria-2026` |

<details>
<summary><b>🎭 Dados de demonstração</b></summary>

Os dados de demonstração ficam só na API: o front não tem nenhum. O `pnpm db:demo`, na pasta dela e depois do `pnpm db:seed`, grava no banco de lá:

- os 6 setores, com as perguntas de cada um na ordem da jornada (o `pronto-atendimento` abre os links acima; a Maternidade está desativada);
- uma conta de cada perfil, as da tabela acima;
- as duas telas de TV dos endereços acima;
- cerca de quatro meses de avaliações até hoje, com comentários e pedidos de retorno;
- uma escala semanal confirmada da Internação e do Pronto Atendimento, com as avaliações ligadas à equipe do plantão. Tudo é inventado, os nomes dos profissionais também.

O código fica em [`prisma/seeds/demonstracao/`](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/tree/develop/prisma/seeds/demonstracao), no repositório da API. Rodar de novo substitui os dados de demonstração, sem duplicar nada, e gera as avaliações até a data de hoje. O comando nunca roda em produção; o README da API explica por quê.

</details>

<details>
<summary><b>🧩 Sem os dados de demonstração</b></summary>

Cadastre pelo próprio painel, com o Super Admin que o `pnpm db:seed` cria (o `SEED_ADMIN_EMAIL` e a senha provisória `SEED_ADMIN_PASSWORD` do `.env` da API), o que a pesquisa e os outros perfis precisam:

- para a pesquisa abrir, um setor, em "Setores", com perguntas, em "Perguntas". Com o endereço `pronto-atendimento`, os links acima abrem a pesquisa;
- para entrar com os outros perfis, os usuários, em "Usuários": ao criar a conta, a janela do convite mostra uma vez só a mensagem com o link e o código de 6 números. Abra o link, digite o código e crie a senha. "Redefinir senha" continua mostrando uma senha provisória, também uma vez só;
- para o dashboard, as respostas, os pedidos de retorno e a TV terem o que mostrar, avaliações respondidas na pesquisa. O telefone para retorno é oferecido na avaliação baixa;
- para a TV, uma tela, em "Telas de TV": a janela mostra o endereço da TV e o código de 6 números, que vale por 1 hora e uma vez só. Abra `/tv` em outro navegador e digite o código.

</details>

<details>
<summary><b>📺 Colocar a TV no ar</b></summary>

O passo a passo também está dentro do sistema, na Ajuda (`/painel/ajuda#tv`), e na janela do código, para quem não abre o GitHub.

1. Em "Telas de TV", "Nova tela", com o lugar onde a TV fica. A janela mostra o endereço da TV e um código de 6 números, que vale por 1 hora e uma vez só.
2. No navegador da TV, abra o endereço do site com `/tv` no fim, sem o `https://` (por exemplo, `fhdod-satisfacao.vercel.app/tv`): é o mesmo que a janela mostra. Se quem instala a TV é outra pessoa (a TI, por exemplo), "Copiar instruções" dá o texto pronto, com o endereço, o código e o prazo, para mandar por e-mail ou pelo chat interno: ela não precisa entrar no painel.
3. Na TV, digite o código com as teclas de número do controle remoto ou com o teclado da tela (as setas e o OK). No sexto número, a TV entra no ar sozinha, em tela cheia, e guarda o acesso: ao ser desligada e ligada, ela volta direto para os números.
4. Confira em "Telas de TV" o "Último acesso", que mostra que a TV entrou.

**Quando algo dá errado:** o código venceu ou não foi aceito? "Gerar código" na lista e digite o novo (depois de 10 códigos errados, a TV espera 15 minutos). A TV voltou a pedir o código? O navegador dela apagou os dados: gere outro. Para trocar a TV de aparelho, ou se o link ou o código caiu em mãos erradas, gere um código e digite na TV certa: cada tela fica numa TV só, e a anterior para de mostrar os números em até 30 segundos, sem excluir a tela. "Esta tela não está ativa" quer dizer que a tela foi desativada, excluída ou passou para outra TV; desativada, "Ativar de novo" a traz de volta sozinha.

Para tirar a TV do ar por um tempo: "Desativar", e ela volta sozinha com "Ativar de novo". "Excluir" tira a tela para sempre.

A TV mostra, ao lado das visões, o QR Code da pesquisa geral (`/avaliar`), o mesmo link geral de "Setores", com o endereço escrito embaixo. O código usa o endereço pelo qual a TV abriu o sistema: abra a TV pelo mesmo endereço que o paciente usa no celular, e não por um endereço interno da rede.

O mais simples é um computador pequeno ou uma TV box ligada à TV, com o Chrome em modo quiosque abrindo o endereço da TV ao ligar (`chrome --kiosk https://<endereço>/tv`) e o descanso de tela desligado: o código se digita uma vez, e o navegador guarda o acesso. O link da tela (`/tv#<token>`), que aparece uma vez só, em "Prefere o link?", na janela da tela nova, é a alternativa para abrir direto num computador: use o link ou o código, porque depois que o código é digitado o link deixa de abrir.

**TVs com navegador antigo:** a tela da TV abre também nos navegadores das Smart TVs desde 2018 (Chromium 53, o das LG daquele ano, e mais novos). O build gera uma segunda versão do JavaScript, que só esses navegadores baixam, e o CSS sai na forma que eles entendem; a lista dos navegadores fica no `browserslist` do `package.json`. Se uma TV mais antiga não abrir, use um computador pequeno ou uma TV box.

</details>

<details>
<summary><b>🧯 Como ver as falhas</b></summary>

As falhas são as de verdade, sem simulação pela URL: pare a API ou deixe o navegador offline (DevTools › Network › Offline).

- **Com a API parada**, a pesquisa não abre e oferece "Tentar de novo".
- **Sem internet no meio da pesquisa**, as respostas continuam na tela, e a mesma chave vai na nova tentativa, sem gravar a avaliação duas vezes.
- **A TV sem rede** mantém os últimos números, com "Sem conexão. Números das HH:MM" no rodapé, e volta sozinha na consulta seguinte.
- **Uma exportação que falha**, sem rede ou num setor que não é da pessoa, mostra um aviso, e o dashboard continua na tela.

Um navegador que abriu a versão simulada do front, de antes da API, ainda guarda o "banco" dela no `localStorage`, na chave `fhdod-mock-banco`. Nada no front o lê nem o grava mais; apagar os dados do site o tira.

</details>

<details>
<summary><b>⚙️ O <code>.env</code> (opcional)</b></summary>

Os padrões já funcionam com a API rodando na máquina e os dois repositórios lado a lado. Copie o [`.env.example`](.env.example) para `.env` só se precisar mudar um deles. Nenhuma variável começa com `VITE_`, então nada do `.env` vai para o site.

| Variável | Padrão | Para quê |
| --- | --- | --- |
| `API_URL` | `http://localhost:3333` | Para onde o `pnpm dev` e o `pnpm preview` repassam o `/api` |
| `OPENAPI_JSON` | `../fhdod-satisfacao-api/openapi.json` | De onde o `pnpm api:tipos` lê o contrato: um caminho ou o endereço do `openapi.json` na API rodando |

</details>

### 🧰 Comandos

| Comando | O que faz |
| --- | --- |
| `pnpm dev` | Servidor de desenvolvimento, com o `/api` repassado para a API |
| `pnpm build` | Gera o site estático em `dist/` |
| `pnpm preview` | Serve o `dist/` para conferir o build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Checagem de tipos do TypeScript |
| `pnpm test` | Testes (Vitest) |
| `pnpm format` | Formata o projeto com o Prettier |
| `pnpm api:tipos` | Gera o `src/lib/api/schema.d.ts` a partir do `openapi.json` da API |

Antes de cada commit, os hooks do Git rodam o ESLint e o Prettier nos arquivos alterados e conferem a mensagem. Em todo pull request, o CI roda lint, tipos, testes e build. As regras do repositório estão no [`AGENTS.md`](AGENTS.md).

### 🔗 Tipos do contrato

Os tipos das rotas, dos corpos, das respostas e dos erros vêm só do `openapi.json` que a API gera e commita na raiz dela. Nenhum tipo da API é escrito à mão no front.

- **O contrato mudou na API?** O PR de lá entra primeiro, com o `openapi.json` atualizado. Depois, aqui, `pnpm api:tipos` e o [`schema.d.ts`](src/lib/api/schema.d.ts) gerado no mesmo PR que usa o contrato novo.
- O [`tipos.ts`](src/lib/api/tipos.ts) só dá às telas os nomes dos tipos gerados (`Setor`, `Pergunta`, `Sessao`...), e o [`cliente.ts`](src/lib/api/cliente.ts) confere o endereço, os parâmetros e o corpo de cada chamada: um contrato que mudou sem o front acompanhar faz o `pnpm typecheck` falhar.
- Para ler o contrato da API rodando, em vez da pasta ao lado: `OPENAPI_JSON=http://localhost:3333/api/docs/openapi.json pnpm api:tipos`.

## 🐳 Imagem Docker

Em homologação e produção, o front é uma imagem Docker: o **Caddy** serve o site com HTTPS automático e repassa `/api` para a API, no mesmo domínio. Quem gera a imagem e sobe o sistema inteiro é o compose de produção da API: o passo a passo da homologação, numa VPS ou com o banco no Supabase, está no [README da API](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/blob/develop/README.md#-produção-e-homologação).

```bash
docker build -t fhdod-satisfacao-web .
docker run --rm -p 8080:80 fhdod-satisfacao-web
```

Abra <http://localhost:8080/s/pronto-atendimento>. O build acontece dentro do Docker, com o Node 26 e o pnpm do `packageManager`, e a imagem final tem só o Caddy, o [`Caddyfile`](Caddyfile) e o `dist/`. Sem `DOMAIN`, o Caddy serve em HTTP na porta 80 do container, o esperado na máquina. Com a API rodando na máquina, o `/api` chega até ela assim:

```bash
docker run --rm -p 8080:80 --add-host=host.docker.internal:host-gateway \
  -e API_UPSTREAM=host.docker.internal:3333 fhdod-satisfacao-web
```

| Variável | Padrão | Para quê |
| --- | --- | --- |
| `DOMAIN` | nenhum: HTTP na porta 80 | O domínio do site, como `avaliacao.exemplo.com.br`. Com ele, o Caddy emite e renova o HTTPS sozinho e manda o HTTP para o HTTPS |
| `API_UPSTREAM` | `api:3333` | Para onde vai o `/api`: o serviço e a porta da API no compose de produção |

No **build** da imagem (`--build-arg`), não no `docker run`:

| Argumento | Padrão | Para quê |
| --- | --- | --- |
| `SITE_URL` | nenhum: o build avisa, e o card sai sem a imagem | O endereço do site, com `https://`, como `https://avaliacao.exemplo.com.br`. Entra no `og:url` e no `og:image` do card do link do convite no WhatsApp (ticket 30), que precisam do endereço completo. Aceita a lista do `CORS_ORIGIN` da API e usa o primeiro endereço; o compose de produção da API passa o `CORS_ORIGIN` |

> [!WARNING]
> `DOMAIN` vazio não é o mesmo que sem `DOMAIN`: com `DOMAIN=`, o Caddy não sobe e acusa `unrecognized global option`. No compose, use `${DOMAIN:?defina o DOMAIN no .env}`. Para testar na máquina, `DOMAIN=:80` serve em HTTP, e `DOMAIN=localhost`, em HTTPS com o certificado do próprio Caddy (`-p 8443:443` e o aviso do navegador são o esperado).

<details>
<summary><b>🔎 O que o Caddy responde</b></summary>

| Endereço | Resposta | Cache no navegador |
| --- | --- | --- |
| `/api` e `/api/*` | Repassado para a API, com o caminho inteiro | O que a API mandar |
| `/assets/*` | Arquivo do build, com hash no nome; 404 se não existir | Um ano (`immutable`): o nome muda quando o arquivo muda |
| Arquivo que existe, como `/favicon.svg` | O arquivo | Conferido a cada acesso (`no-cache`) |
| `/convite` | O `convite.html`: a mesma aplicação, com o card do link no WhatsApp no `<head>` | Conferido a cada acesso (`no-cache`) |
| Qualquer outro caminho: `/s/...`, `/totem`, `/totem/...`, `/tv`, `/painel/...` | O `index.html`, para o link abrir direto e ao recarregar | Conferido a cada acesso (`no-cache`), para uma versão nova chegar na hora |

O que é texto (HTML, JS, CSS, JSON e SVG) sai comprimido com zstd ou gzip, conforme o navegador aceitar. Não há log de acesso: os tokens da TV e do complemento da pesquisa vão em cabeçalhos, e quem registra cada chamada é a API.

</details>

<details>
<summary><b>🖥️ No servidor</b></summary>

O compose de produção da API cuida disto, mas a imagem precisa de:

- `DOMAIN` com o domínio, e o DNS dele apontando para o servidor;
- as portas 80 e 443 abertas, e a 443/udp, para o HTTP/3;
- um volume em `/data`, onde ficam os certificados. Sem ele, cada container novo pede outro certificado, e o Let's Encrypt limita as emissões por semana. Outro volume em `/config` guarda a configuração que o Caddy salva;
- a API como serviço `api`, na porta 3333 e na mesma rede, ou o `API_UPSTREAM` apontando para ela.

Por exemplo, num compose em `infra/`, no repositório da API (os caminhos são relativos à pasta do arquivo):

```yaml
caddy:
  build:
    context: ../../fhdod-satisfacao-web
    args:
      SITE_URL: ${CORS_ORIGIN:?defina o CORS_ORIGIN no .env}
  environment:
    DOMAIN: ${DOMAIN:?defina o DOMAIN no .env}
  ports:
    - 80:80
    - 443:443
    - 443:443/udp
  volumes:
    - caddy-dados:/data
    - caddy-config:/config
  depends_on:
    api:
      condition: service_healthy
```

**Hospedagem estática:** o build também é um site estático comum, que pode ir para uma hospedagem estática numa demonstração. O `vercel.json` (Vercel) e o `public/_redirects` (Netlify e Cloudflare Pages) fazem os links diretos abrirem ao recarregar, com o `/convite` no `convite.html`. Fora da Vercel, o build precisa do `SITE_URL` para o card do convite ter a imagem. Sem a API atrás do `/api`, a pesquisa, o painel e a TV mostram que não deu para abrir.

</details>

## 📂 Estrutura

```text
fhdod-satisfacao-web/
├── src/
│   ├── app/          # rotas, guardas de acesso e o carregamento sob demanda de cada área
│   ├── features/     # um assunto por pasta: pesquisa, dashboard, respostas, tv-wall...
│   ├── components/   # peças de várias áreas; ui/ é gerado pelo shadcn/ui
│   ├── lib/api/      # cliente HTTP, tipos gerados do contrato e o erro padrão
│   ├── stores/       # a sessão do painel (Zustand)
│   ├── styles/       # cores, fonte e temas
│   └── assets/       # o logo e os rostinhos (Fluent Emoji)
├── scripts/          # o gerador dos tipos do contrato
├── Caddyfile         # HTTPS, repasse do /api e cache
├── Dockerfile        # build com o Node e imagem final só com o Caddy
└── docs/             # plano do front, tickets, registros e as imagens deste README
```

## 📚 Documentação

| Documento | Para quê |
| --- | --- |
| [`AGENTS.md`](AGENTS.md) | Como trabalhar no repositório: branches, commits, tickets, definição de pronto e as regras do front |
| [`docs/plano-frontend.md`](docs/plano-frontend.md) | As telas, a interface, os dispositivos e a acessibilidade |
| [Plano de Desenvolvimento](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/blob/develop/docs/Plano%20de%20Desenvolvimento%20-%20FHDOD.md) | As regras de negócio, o contrato e a arquitetura, no repositório da API |
| [`docs/tickets/`](docs/tickets/) | O que fazer, um ticket por arquivo, espelhados nas issues |
| [`docs/registros/`](docs/registros/) | O registro de cada etapa, com as decisões e o porquê |

<div align="center">
<br>
<sub>Feito para a <b>Fundação Hospitalar Dr. Oswaldo Diesel</b> · a API fica no <a href="https://github.com/GabrielPittaBr/fhdod-satisfacao-api/tree/develop">fhdod-satisfacao-api</a></sub>
</div>

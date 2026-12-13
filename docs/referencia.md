# Referência do front: endereços, TV, falhas, `.env`, imagem Docker e Caddy

O que saiu do [README](../README.md) para ele ficar curto: os detalhes que se consultam de vez em quando. A publicação, dos dois repositórios, está no [README da API](https://github.com/GabrielPittaBr/fhdod-satisfacao-api#-publicação), em "Publicação".

## Endereços

Com o `pnpm dev` e a API rodando ao lado (com os dados de demonstração dela, na sua máquina):

| Endereço | O que abre |
| --- | --- |
| <http://localhost:5173/login> | O painel: entre com uma das contas de demonstração da API |
| <http://localhost:5173/painel/ajuda> | A Ajuda do painel, para todos os perfis: o menu, os indicadores, a pesquisa, a senha, as escalas, como colocar a TV no ar, o registro de ações e o contato de quem desenvolveu o sistema |
| <http://localhost:5173/painel/perguntas> | As perguntas da pesquisa, com a escolha do setor no topo; o setor escolhido fica no endereço (`/painel/perguntas?setor=1`). O Super Admin escolhe entre todos os setores, e o gestor, entre os seus. Os setores, os QR Codes e o link geral ficam em `/painel/setores`, só para o Super Admin |
| <http://localhost:5173/painel/auditoria> | O registro de ações: quem fez o quê no painel e quando, com o antes e o depois de cada mudança. O Super Admin vê tudo, com o IP; o Gestor, as ações das pessoas dos seus setores |
| <http://localhost:5173/painel/configuracoes> | As configurações do hospital inteiro (só o Super Admin): os tempos do totem, os limites de nota baixa e baixíssima, até qual nota a pesquisa pergunta o que não foi bom e quanto o paciente pode escrever. As notas e os textos mexem nas avaliações: a tela avisa em destaque e confirma antes de mudar um limite |
| <http://localhost:5173/painel/escalas> | As escalas (o Super Admin e o Gestor): o envio da planilha de escala, a prévia, a confirmação e as escalas importadas, com o modelo da planilha para baixar. Para testar, as planilhas de `../fhdod-satisfacao-api/docs/modelos/` têm só nomes inventados |
| <http://localhost:5173/painel/categorias> e <http://localhost:5173/painel/turnos> | As categorias e os turnos (só o Super Admin) |
| <http://localhost:5173/avaliar> | A pesquisa geral, no lugar do link do Google Forms: a pessoa escolhe os setores e responde só as perguntas deles |
| <http://localhost:5173/s/pronto-atendimento> | A pesquisa do setor, para onde o QR Code leva |
| <http://localhost:5173/totem/pronto-atendimento> | A mesma pesquisa no modo totem, para o aparelho de um setor |
| <http://localhost:5173/totem> | A pesquisa geral no modo totem, para o aparelho do hospital que atende todos os setores. Nos aparelhos do hospital, abra sempre um link de totem: o `/avaliar` e o `/s/...` não recomeçam sozinhos |
| <http://localhost:5173/tv> | O endereço da TV: abre a tela do código de 6 números, para digitar com o controle remoto. Depois de digitado, a TV guarda o acesso e volta direto para os números |
| <http://localhost:5173/tv#demo-recepcao-fhdod> | A TV da tela de demonstração, pelo link |
| `/tv#demo-corredor-desativada` | Uma tela desativada: mostra que a tela não está ativa, com "Digitar outro código" |
| `/convite#<token>` | Onde quem foi convidado cria a própria senha. O link sai da janela do convite, em "Usuários". É a única página com HTML próprio, o `convite.html`, que traz o card do link no WhatsApp |
| `/s/<setor>` de um setor desativado ou que não existe | A mensagem de pesquisa indisponível |

No primeiro acesso, o painel pede uma senha nova antes de abrir: só a nova e a confirmação, porque a provisória acabou de ser digitada no login. A entrada com a senha provisória vale por 30 minutos.

## Dados de demonstração

Ficam só na API: o front não tem nenhum. O `pnpm db:demo`, na pasta dela e depois do `pnpm db:seed`, grava os 6 setores com as perguntas, uma conta de cada perfil, as duas telas de TV dos endereços acima, cerca de quatro meses de avaliações até hoje e uma escala semanal confirmada. As contas e as regras estão no [`docs/demonstracao.md`](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/blob/develop/docs/demonstracao.md) da API. **Nunca no sistema do hospital.**

## Sem os dados de demonstração

Cadastre pelo próprio painel, com o Super Admin que o `pnpm db:seed` cria (o `SEED_ADMIN_EMAIL` e a senha provisória `SEED_ADMIN_PASSWORD` do `.env` da API), o que a pesquisa e os outros perfis precisam. É também o caminho do hospital, depois da publicação:

- para a pesquisa abrir, um setor, em "Setores", com perguntas, em "Perguntas";
- para entrar com os outros perfis, os usuários, em "Usuários": ao criar a conta, a janela do convite mostra uma vez só a mensagem com o link e o código de 6 números. Abra o link, digite o código e crie a senha. "Redefinir senha" continua mostrando uma senha provisória, também uma vez só;
- para o dashboard, as respostas, os pedidos de retorno e a TV terem o que mostrar, avaliações respondidas na pesquisa;
- para a TV, uma tela, em "Telas de TV": a janela mostra o endereço da TV e o código de 6 números, que vale por 1 hora e uma vez só. Abra `/tv` em outro navegador e digite o código.

## Colocar a TV no ar

O passo a passo também está dentro do sistema, na Ajuda (`/painel/ajuda#tv`), e na janela do código, para quem não abre o GitHub.

1. Em "Telas de TV", "Nova tela", com o lugar onde a TV fica. A janela mostra o endereço da TV e um código de 6 números, que vale por 1 hora e uma vez só.
2. No navegador da TV, abra o endereço do site com `/tv` no fim, sem o `https://`: é o mesmo que a janela mostra. Se quem instala a TV é outra pessoa (a TI, por exemplo), "Copiar instruções" dá o texto pronto, com o endereço, o código e o prazo, para mandar por e-mail ou pelo chat interno.
3. Na TV, digite o código com as teclas de número do controle remoto ou com o teclado da tela (as setas e o OK). No sexto número, a TV entra no ar sozinha, em tela cheia, e guarda o acesso: ao ser desligada e ligada, ela volta direto para os números.
4. Confira em "Telas de TV" o "Último acesso", que mostra que a TV entrou.

**Quando algo dá errado:** o código venceu ou não foi aceito? "Gerar código" na lista e digite o novo (depois de 10 códigos errados, a TV espera 15 minutos). A TV voltou a pedir o código? O navegador dela apagou os dados: gere outro. Para trocar a TV de aparelho, ou se o link ou o código caiu em mãos erradas, gere um código e digite na TV certa: cada tela fica numa TV só, e a anterior para de mostrar os números em até 30 segundos. "Esta tela não está ativa" quer dizer que a tela foi desativada, excluída ou passou para outra TV; desativada, "Ativar de novo" a traz de volta sozinha. "Excluir" tira a tela para sempre.

A TV mostra, ao lado das visões, o QR Code da pesquisa geral (`/avaliar`), com o endereço pelo qual a TV abriu o sistema: abra a TV pelo mesmo endereço que o paciente usa no celular, e não por um endereço interno da rede.

O mais simples é um computador pequeno ou uma TV box ligada à TV, com o Chrome em modo quiosque abrindo o endereço da TV ao ligar (`chrome --kiosk https://<endereço>/tv`) e o descanso de tela desligado. O link da tela (`/tv#<token>`), que aparece uma vez só, em "Prefere o link?", na janela da tela nova, é a alternativa para abrir direto num computador: use o link ou o código, porque depois que o código é digitado o link deixa de abrir.

**TVs com navegador antigo:** a tela da TV abre também nos navegadores das Smart TVs desde 2018 (Chromium 53 e mais novos). O build gera uma segunda versão do JavaScript, que só esses navegadores baixam, e o CSS sai na forma que eles entendem; a lista dos navegadores fica no `browserslist` do `package.json`. Se uma TV mais antiga não abrir, use um computador pequeno ou uma TV box.

## Como ver as falhas

As falhas são as de verdade, sem simulação pela URL: pare a API ou deixe o navegador offline (DevTools › Network › Offline).

- **Com a API parada**, a pesquisa não abre e oferece "Tentar de novo".
- **Sem internet no meio da pesquisa**, as respostas continuam na tela, e a mesma chave vai na nova tentativa, sem gravar a avaliação duas vezes.
- **A TV sem rede** mantém os últimos números, com "Sem conexão. Números das HH:MM" no rodapé, e volta sozinha na consulta seguinte.
- **Uma exportação que falha**, sem rede ou num setor que não é da pessoa, mostra um aviso, e o dashboard continua na tela.

## O `.env` (opcional)

Os padrões já funcionam com a API rodando na máquina e os dois repositórios lado a lado. Copie o [`.env.example`](../.env.example) para `.env` só se precisar mudar um deles. Nenhuma variável começa com `VITE_`, então nada do `.env` vai para o site.

| Variável | Padrão | Para quê |
| --- | --- | --- |
| `API_URL` | `http://localhost:3333` | Para onde o `pnpm dev` e o `pnpm preview` repassam o `/api` |
| `OPENAPI_JSON` | `../fhdod-satisfacao-api/openapi.json` | De onde o `pnpm api:tipos` lê o contrato: um caminho ou o endereço do `openapi.json` na API rodando |
| `SITE_URL` | Nenhum | O endereço do site, para o card do convite, no build fora da Vercel e da imagem Docker |

## Tipos do contrato

Os tipos das rotas, dos corpos, das respostas e dos erros vêm só do `openapi.json` que a API gera e commita na raiz dela. Nenhum tipo da API é escrito à mão no front.

- **O contrato mudou na API?** O PR de lá entra primeiro, com o `openapi.json` atualizado. Depois, aqui, `pnpm api:tipos` e o [`schema.d.ts`](../src/lib/api/schema.d.ts) gerado no mesmo PR que usa o contrato novo.
- O [`tipos.ts`](../src/lib/api/tipos.ts) só dá às telas os nomes dos tipos gerados (`Setor`, `Pergunta`, `Sessao`...), e o [`cliente.ts`](../src/lib/api/cliente.ts) confere o endereço, os parâmetros e o corpo de cada chamada: um contrato que mudou sem o front acompanhar faz o `pnpm typecheck` falhar.
- Para ler o contrato da API rodando, em vez da pasta ao lado: `OPENAPI_JSON=http://localhost:3333/api/docs/openapi.json pnpm api:tipos`.

## Imagem Docker

Num servidor, o front é uma imagem Docker: o **Caddy** serve o site com HTTPS automático e repassa `/api` para a API, no mesmo domínio. Quem gera a imagem e sobe o sistema inteiro é o compose de produção da API (o caminho da AWS, no README de lá).

```bash
docker build -t fhdod-satisfacao-web .
docker run --rm -p 8080:80 fhdod-satisfacao-web
```

Abra <http://localhost:8080/s/pronto-atendimento>. O build acontece dentro do Docker, com o Node 26 e o pnpm do `packageManager`, e a imagem final tem só o Caddy, o [`Caddyfile`](../Caddyfile) e o `dist/`. Sem `DOMAIN`, o Caddy serve em HTTP na porta 80 do container. Com a API rodando na máquina, o `/api` chega até ela assim:

```bash
docker run --rm -p 8080:80 --add-host=host.docker.internal:host-gateway \
  -e API_UPSTREAM=host.docker.internal:3333 fhdod-satisfacao-web
```

| Variável | Padrão | Para quê |
| --- | --- | --- |
| `DOMAIN` | Nenhum: HTTP na porta 80 | O domínio do site, como `avaliacao.exemplo.com.br`. Com ele, o Caddy emite e renova o HTTPS sozinho e manda o HTTP para o HTTPS |
| `API_UPSTREAM` | `api:3333` | Para onde vai o `/api`: o serviço e a porta da API no compose de produção |
| `SITE_URL` (no build, com `--build-arg`) | Nenhum: o build avisa, e o card sai sem a imagem | O endereço do site, com `https://`, para o `og:url` e o `og:image` do card do convite. Aceita a lista do `CORS_ORIGIN` da API e usa o primeiro endereço; o compose de produção da API passa o `CORS_ORIGIN` |

`DOMAIN` vazio não é o mesmo que sem `DOMAIN`: com `DOMAIN=`, o Caddy não sobe e acusa `unrecognized global option`. Para testar na máquina, `DOMAIN=:80` serve em HTTP, e `DOMAIN=localhost`, em HTTPS com o certificado do próprio Caddy (`-p 8443:443` e o aviso do navegador são o esperado).

**No servidor**, o compose de produção da API cuida disto, mas a imagem precisa de: `DOMAIN` com o domínio, e o DNS dele apontando para o servidor; as portas 80 e 443 abertas, e a 443/udp, para o HTTP/3; um volume em `/data`, onde ficam os certificados (sem ele, cada container novo pede outro certificado, e o Let's Encrypt limita as emissões por semana), e outro em `/config`; e a API como serviço `api`, na porta 3333 e na mesma rede, ou o `API_UPSTREAM` apontando para ela.

### O que o Caddy responde

| Endereço | Resposta | Cache no navegador |
| --- | --- | --- |
| `/api` e `/api/*` | Repassado para a API, com o caminho inteiro | O que a API mandar |
| `/assets/*` | Arquivo do build, com hash no nome; 404 se não existir | Um ano (`immutable`): o nome muda quando o arquivo muda |
| Arquivo que existe, como `/favicon.svg` | O arquivo | Conferido a cada acesso (`no-cache`) |
| `/convite` | O `convite.html`: a mesma aplicação, com o card do link no WhatsApp no `<head>` | Conferido a cada acesso (`no-cache`) |
| Qualquer outro caminho: `/s/...`, `/totem`, `/totem/...`, `/tv`, `/painel/...` | O `index.html`, para o link abrir direto e ao recarregar | Conferido a cada acesso (`no-cache`), para uma versão nova chegar na hora |

O que é texto (HTML, JS, CSS, JSON e SVG) sai comprimido com zstd ou gzip, conforme o navegador aceitar. Não há log de acesso: os tokens da TV e do complemento da pesquisa vão em cabeçalhos, e quem registra cada chamada é a API.

## Hospedagem estática

O build também é um site estático comum. O [`vercel.json`](../vercel.json) (Vercel) e o `public/_redirects` (Netlify e Cloudflare Pages) fazem os links diretos abrirem ao recarregar, com o `/convite` no `convite.html`. Na Vercel, o `vercel.json` repassa também o `/api` para a API, e o card do convite leva o domínio de produção do projeto (`VERCEL_PROJECT_PRODUCTION_URL`, que a Vercel passa ao build). Fora da Vercel, o build precisa do `SITE_URL` para o card do convite ter a imagem. Sem a API atrás do `/api`, a pesquisa, o painel e a TV mostram que não deu para abrir.

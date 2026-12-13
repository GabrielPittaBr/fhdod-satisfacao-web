<div align="center">

<img src="assets/img/logo.png" alt="FHDOD — Fundação Hospitalar Dr. Oswaldo Diesel" width="220">

<h1>Sistema de Satisfação Hospitalar · Front-end</h1>

<p><b>A pesquisa do paciente, o painel da gestão e a TV da recepção da FHDOD.</b></p>

<p><a href="#-publicação">Publicação</a> · <a href="#-como-rodar">Como rodar</a> · <a href="#-documentação">Documentação</a></p>

</div>

---

O paciente avalia o atendimento pelo celular, lendo o QR Code do setor, ou pelo totem, sem login. A gestão acompanha os indicadores, as respostas e os pedidos de retorno no painel, e a TV da recepção mostra os números dos últimos 30 dias. **Este repositório é o front-end**, um site estático em React (Vite, TypeScript e Tailwind); tudo o que ele mostra vem da [API](https://github.com/GabrielPittaBr/fhdod-satisfacao-api), e os dois são publicados juntos.

<table>
  <tr>
    <td align="center"><img src="docs/imagens/pesquisa.png" alt="Pesquisa no celular: Como foi o seu atendimento?, com os rostinhos de 1 a 5" width="170"><br><sub>📱 Pesquisa</sub></td>
    <td align="center"><img src="docs/imagens/painel.png" alt="Painel: o NPS do período e o NPS por setor" width="380"><br><sub>📊 Painel</sub></td>
    <td align="center"><img src="docs/imagens/tv.png" alt="TV da recepção: o NPS dos últimos 30 dias, a média das notas e o QR Code da pesquisa geral" width="380"><br><sub>📺 TV</sub></td>
  </tr>
</table>

| | Área | O que faz |
| :---: | --- | --- |
| 📱 | **Pesquisa** | Pelo QR Code do setor (`/s/<setor>`), pelo link geral (`/avaliar`), em que a pessoa escolhe os setores, ou pelo totem (`/totem`), que recomeça sozinho. Os rostinhos de 1 a 5, a nota de 0 a 10, o comentário e o telefone para retorno, cada resposta gravada na hora |
| 📊 | **Painel** | Indicadores, respostas, pedidos de retorno, cadastros, usuários (por convite), escalas, telas de TV, exportações, registro de ações e configurações, com o menu de cada perfil e a Ajuda (`/painel/ajuda`) |
| 📺 | **TV** | Os números dos últimos 30 dias, que se leem de longe, sem dado pessoal, e o QR Code da pesquisa geral. A TV entra no ar com um código de 6 números digitado em `/tv` |
| ♿ | **Acessibilidade** | O tamanho do texto em quatro níveis e a tradução para Libras pelo VLibras |

## 🚀 Publicação

> [!IMPORTANT]
> **O passo a passo da publicação, dos dois repositórios, fica no [README da API](https://github.com/GabrielPittaBr/fhdod-satisfacao-api#-publicação), em "Publicação"**, na Vercel ou na AWS. Clone os dois repositórios lado a lado e siga o de lá do começo ao fim.

O que é deste repositório, e o roteiro da API já cobre:

- **Na Vercel**, o site é estático e não tem variáveis. O [`vercel.json`](vercel.json) repassa o `/api` para a API, no mesmo domínio do site, e hoje aponta para a API da demonstração pública do autor: **troque o destino pelo domínio de produção da API do hospital antes de publicar** (passo A5 de lá). Sem a troca, o site do hospital mostraria os dados inventados e o "Testar sem senha" da demonstração.
- **Na AWS**, o compose de produção da API gera a imagem deste repositório (o Caddy, com o HTTPS e o site), a partir da pasta ao lado. Não há nada a fazer aqui.
- **"Testar sem senha" no login** só aparece quando a API tem o `DEMO_LOGIN_ENABLED` ligado, o que nunca acontece no hospital. O front pergunta à API e, desligada, não mostra nada.

Os detalhes da imagem Docker, do Caddy e da hospedagem estática estão em [`docs/referencia.md`](docs/referencia.md).

## 💻 Como rodar

Node.js 26 e pnpm 12, com a [API](https://github.com/GabrielPittaBr/fhdod-satisfacao-api#-rodar-localmente) rodando ao lado, na pasta `../fhdod-satisfacao-api` (de lá saem os dados e o contrato):

```bash
git clone -b develop https://github.com/<dono>/fhdod-satisfacao-web.git
cd fhdod-satisfacao-web
pnpm install   # dependências e hooks do Git
pnpm dev       # http://localhost:5173, com o /api repassado para a API em http://localhost:3333
```

Com os dados de demonstração da API, entre em <http://localhost:5173/login> com uma das contas dela (`admin@fhdod.example`, senha `admin-demo-2026`, e as outras do [`docs/demonstracao.md`](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/blob/develop/docs/demonstracao.md) de lá). Os endereços de cada tela, o `.env` opcional e como colocar a TV no ar estão em [`docs/referencia.md`](docs/referencia.md).

| Comando | O que faz |
| --- | --- |
| `pnpm dev` | Servidor de desenvolvimento, com o `/api` repassado para a API |
| `pnpm build` e `pnpm preview` | O site estático em `dist/`, e ele servido para conferir |
| `pnpm lint`, `pnpm typecheck` e `pnpm test` | ESLint, a checagem de tipos e os testes (Vitest) |
| `pnpm api:tipos` | Gera o `src/lib/api/schema.d.ts` a partir do `openapi.json` da API |

Os tipos das rotas vêm só do `openapi.json` que a API gera: quando o contrato muda, o PR da API entra primeiro, e aqui o `pnpm api:tipos` gera o `schema.d.ts` no mesmo PR que usa o contrato novo. Em todo pull request, o CI roda lint, tipos, testes e build. As regras do repositório estão no [`AGENTS.md`](AGENTS.md).

## 📚 Documentação

| Documento | Para quê |
| --- | --- |
| [`AGENTS.md`](AGENTS.md) | Como trabalhar no repositório: branches, commits, tickets, definição de pronto e as regras do front |
| [`docs/referencia.md`](docs/referencia.md) | Os endereços de cada tela, a TV no ar, as falhas, o `.env`, a imagem Docker e o Caddy |
| [`docs/plano-frontend.md`](docs/plano-frontend.md) | As telas, a interface, os dispositivos e a acessibilidade |
| [Plano de Desenvolvimento](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/blob/develop/docs/Plano%20de%20Desenvolvimento%20-%20FHDOD.md) | As regras de negócio, o contrato e a arquitetura, no repositório da API |
| [`docs/tickets/`](docs/tickets/) e [`docs/registros/`](docs/registros/) | O que fazer, um ticket por arquivo, e o registro de cada etapa, com as decisões |

<div align="center">
<br>
<sub>Feito para a <b>Fundação Hospitalar Dr. Oswaldo Diesel</b> · a API fica no <a href="https://github.com/GabrielPittaBr/fhdod-satisfacao-api">fhdod-satisfacao-api</a></sub>
</div>

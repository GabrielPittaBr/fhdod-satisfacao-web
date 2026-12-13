# Publicação para o hospital: o README aponta para o roteiro de deploy da API

13/12/2026 · Agente (Claude Code) · Sem ticket: a última atualização do README antes de os repositórios passarem ao professor, que vai publicar o sistema para o hospital pedindo a um agente de IA "faça o deploy desse sistema aqui"

> O roteiro de publicação, dos dois repositórios, fica no README da API, em "Publicação", e as decisões, no registro do mesmo dia lá (`docs/registros/2026-12-13-01-publicacao-para-o-hospital.md`).

## O que foi feito

- **README enxuto:** o que o front é, as quatro áreas, a "Publicação" (que manda para o roteiro da API e diz o que é deste repositório: o destino do `/api` no `vercel.json`, a imagem Docker gerada pelo compose da API e o "Testar sem senha", que só a API liga), o "Como rodar" e a documentação. Caiu de 378 para cerca de 95 linhas, com as badges das tecnologias.
- **`docs/referencia.md`, novo:** o que saiu do README e se consulta de vez em quando: os endereços de cada tela, os dados de demonstração e o caminho sem eles, a TV no ar, as falhas, o `.env`, os tipos do contrato, a imagem Docker, o que o Caddy responde e a hospedagem estática.
- **`CLAUDE.md`:** não carrega mais o `AGENTS.md` sozinho. Diz ao Claude Code que publicar é seguir o README da API, e que mudar o código pede ler o `AGENTS.md` antes.
- **Referências ao README antigo** trocadas pelo `docs/referencia.md` e pelo `docs/demonstracao.md` da API: `AGENTS.md`, `Caddyfile` e `Dockerfile`.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| O passo a passo da publicação só no README da API | O deploy, na Vercel ou na AWS, precisa dos dois repositórios lado a lado. Um roteiro só evita que o agente siga metade em cada lugar |
| O `vercel.json` continua apontando para a API da demonstração, e o roteiro manda trocá-lo | O destino do repasse não lê variáveis, e a demonstração do autor continua sendo construída a partir da `main` até a transferência: trocar o endereço agora a derrubaria. O README avisa em destaque, e a conferência da publicação acusa o "Testar sem senha" que apareceria sem a troca |
| O "Testar sem senha" explicado na publicação | É a dúvida de quem viu a demonstração: os botões só aparecem quando a API tem o `DEMO_LOGIN_ENABLED` ligado, e o front não decide isso |
| O `CLAUDE.md` sem o `@AGENTS.md` | O `AGENTS.md` tem cerca de 53 KB e entraria inteiro no contexto de um agente que só vai publicar o sistema. Quem muda o código continua lendo o arquivo inteiro antes |

## Ferramentas e skills usadas

- Claude Code, com o conector da Vercel para conferir os projetos da demonstração.

## O que mudou em relação ao plano

- Nada nas telas. O README deixou de ser o guia de cada endereço, que foi para o `docs/referencia.md`.

## Pendências e dúvidas

- Na publicação do hospital na Vercel, a troca do destino do `/api` no `vercel.json` é feita por quem publica, num PR (passo A5 do roteiro da API).

# 24 — Demonstração pública: entrada sem senha por perfil no login e deploy na Vercel

**Issue:** [#49](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/49). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** Quem abre o link da demonstração pública testa o painel sem saber senha nenhuma: no login, "Testar sem senha" tem um botão por perfil (Super Admin, Gestor de setor, Ouvidoria e Visualizador), com o que o perfil faz e em que conta entra. É a tela da entrada de demonstração da API (ticket 31 de lá). O site vai para a Vercel, com o `/api` repassado para a API de lá, no mesmo domínio.

Sem a entrada ligada na API, como no servidor do hospital, a API responde 404 e o login fica só com o formulário.

**Bloqueado por:** API 31 — Demonstração pública na Vercel, com entrada sem senha por perfil

**Status:** done

**Critérios de aceite:**

- [x] O login mostra um botão por conta que o `GET /auth/demonstracao` devolve, com o rótulo do perfil, o que ele faz e o nome e os setores da conta; o toque entra pelo `POST /auth/demonstracao` e leva ao painel.
- [x] Com o 404 da API, o login fica como era: só o formulário.
- [x] Os tipos vêm do contrato gerado (`pnpm api:tipos`), e as duas chamadas ficam no `features/auth/api.ts`, com os testes da API de mentira.
- [x] Botões de pelo menos 48 px, com foco visível; o leitor de tela lê o perfil como o nome do botão e o que ele faz como a descrição; sem rolagem horizontal em 375×812 e em 1366×768.
- [x] O site publicado na Vercel, com o `/api` repassado para a API da demonstração e os arquivos de `/assets` guardados por um ano.

# Tela de configurações, com os tempos do totem

11/12/2026 · Agente (Claude Code)

> Ticket [27](../tickets/27-tela-de-configuracoes.md), issue [#71](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/71). Depende do ticket 34 da API ([GabrielPittaBr/fhdod-satisfacao-api#76](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/76), PR #81 de lá), `done` na `develop` de lá.
>
> O Super Admin passa a mudar pelo painel os dois tempos do totem, que antes só mudavam no banco: quanto o agradecimento fica na tela e quanto o aparelho espera sem ninguém tocar.

## O que foi feito

- **`/painel/configuracoes`** (`features/configuracoes/`): a seção "Totem", com os dois tempos em segundos. Cada campo diz o que muda no aparelho, a faixa e o padrão, e tem o "Voltar ao padrão" quando está diferente dele. O "Salvar" manda só o que mudou, e a tela mostra o que a API devolveu.
- **Quando a mudança vale**, escrito na própria tela: cada totem busca os tempos ao recomeçar.
- **Menu e rota:** "Configurações" no fim do grupo Administração. Os dois pedem `configuracoes:gerenciar`.
- **Registro de ações:** "mudou as configurações", com o antes e o depois em segundos e a ação no filtro.
- **Ajuda:** no tópico "O totem", o Super Admin lê onde mudar os tempos, com o link, e os outros perfis, que quem muda é ele.
- **`aplicarErroDaApi`** (`lib/salvar.ts`) aceita o nome da seção, para o erro de `totem.reinicioSegundos` cair no campo `reinicioSegundos`.
- **Tipos do contrato:** `schema.d.ts` gerado de novo, do `openapi.json` da `develop` da API (`cb57de2`).
- **Docs:** `AGENTS.md`, README e plano do front.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| A validação e o texto de cada campo são montados com a faixa e o padrão que a API manda | O ticket pede nenhum número fixo no front. Se a API mudar a faixa, a tela acompanha sem código novo. Os testes usam faixas diferentes das reais, para provar isso |
| Salvar sem mudança mostra "Nada mudou: os tempos já são estes." | O ticket pede que nada seja enviado. Sem o aviso, o botão pareceria quebrado |
| Se outra pessoa muda um tempo com a tela aberta, o campo em que ninguém mexeu acompanha, e o que foi digitado fica | Sem isso, a tela mostraria um valor velho, e salvar gravaria o velho por cima do novo |
| O "Voltar ao padrão" leva o foco para o campo | O botão some ao ser usado. Sem isso, quem usa o teclado voltaria ao começo da página |
| O "Salvar" usa `aria-disabled` durante o envio, e não `disabled` | O `disabled` tirava o foco do botão, e quem salva pelo teclado se perdia. Um segundo clique durante o envio não manda nada |
| A roda do mouse não muda o número | Nos campos numéricos do navegador, rolar a página com o campo em foco mudaria o tempo sem a pessoa perceber |
| No registro de ações, a unidade vem do nome do campo (`...Segundos`) | Um tempo novo da API já aparece com a unidade, sem outra lista para manter |

## Ferramentas e skills usadas

- Claude Code, lendo a issue, o contrato da API e os formulários que o painel já tem.
- A API da `develop` com um banco descartável no Docker, o seed e os dados de demonstração.
- O navegador do Claude Code.
- A skill `web-design-guidelines`, com as regras atuais buscadas na fonte. Três pontos ficaram como estão:
  - **sem aviso ao sair com mudanças não salvas:** nenhum formulário do painel tem, e aqui são dois números;
  - **o botão se chama só "Salvar":** é o texto que o ticket pede;
  - **aspas retas no texto:** é o padrão do projeto.

## Como foi verificado

- **Testes:** 513 em 53 arquivos, todos passando, com `pnpm lint`, `pnpm typecheck` e `pnpm build`.
- **Salvar, com a API de verdade:** de 15 para 12 no agradecimento, só esse valor mudou no banco, e o registro de ações guardou o antes e o depois. Sem mudança, nenhum envio.
- **Erros:** vazio, 12,5 e 99 param no campo, com a faixa e o foco nele, sem envio. O 400 da API aparece no campo certo. Com a API parada, a mensagem aparece e o valor digitado fica.
- **Totens abertos** (`/totem` e `/totem/raio-x`), com os tempos mudados de 12 e 60 para 10 e 30 segundos: a avaliação seguinte à mudança ainda perguntou "Ainda está aí?" aos 60 s, porque os totens estavam parados na abertura. Depois de recomeçar, o aviso veio aos 30 s, e o agradecimento recomeçou em 10 s, nos dois.
- **Perfis:** como Super Admin e como Gestor. O Gestor não vê o item no menu, recebe a tela de sem acesso no endereço e lê na Ajuda que quem muda é o Super Admin. Ouvidoria e Visualizador, só nos testes automáticos.
- **Tamanhos:** 1366×768 e 360×740, este também com o texto em 130%, sem rolagem horizontal. Salvar e "Voltar ao padrão" pelo teclado.

## O que mudou em relação ao plano

- O plano do front deixava as configurações para a fase 2. A tela começa agora, pelos tempos do totem; os limites de nota, o motivo e o tamanho dos textos entram pelo ticket 28 (#72).

## Pendências e dúvidas

- O toque foi conferido pelo tamanho dos botões e no modo celular do navegador, não num aparelho de verdade.
- Não foi testado com um leitor de tela: foi conferido que o aviso de salvar aparece numa região que ele anuncia.
- O Gestor vê "Mudou as configurações" no filtro do registro de ações, mas a lista vem vazia: a API não mostra a ele as ações do Super Admin.

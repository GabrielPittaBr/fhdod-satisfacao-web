# Acessibilidade também no totem

04/12/2026 · Agente (Claude Code)

> Mudança sem ticket, pedida direto pelo time. O totem passa a ter o mesmo menu "Acessibilidade" da pesquisa pelo celular e do `/avaliar`: aumentar e diminuir o texto e traduzir para Libras pelo VLibras. Tudo reaproveita o que já existia.

## O que foi feito

- **`Moldura.tsx`:** o `MenuAcessibilidade` aparece também no totem (saiu o `noTotem`).
- **`Raiz.tsx`:** o VLibras carrega também no totem; continua fora só da TV.
- **`globals.css`:** cada nível do texto vira a variável `--escala-do-texto` (0,9, 1,15 e 1,3). Fora do totem, o `<html>` fica com `calc(100% * escala)`, o mesmo resultado de antes; no totem, a escala multiplica o `clamp(18px, 1.2vw + 1.2vh, 28px)` dele. O botão do VLibras deixou de ser escondido no totem.
- **`TotemPage.tsx`:** o reinício volta o texto ao Normal, para o próximo paciente.
- **Testes** (`acessibilidade.test.ts`): a variável de cada nível e as duas regras que a usam (fora da TV e no totem).
- **`AGENTS.md`:** as regras do menu e do VLibras.

## Como foi verificado

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (397 testes em 45 arquivos) e `pnpm build` passaram.
- **Totem (`/totem/internacao`), 1080×1920, com a API local:** o botão "Acessibilidade" aparece no topo; a raiz vai de 28 px a 36,4 px no Muito grande (28 × 1,3); "Traduzir para Libras" abre o VLibras.
- **Pesquisa geral (`/avaliar`), no computador:** os níveis continuam iguais (14,4, 16, 18,4 e 20,8 px).

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| O mesmo menu da pesquisa, sem nada novo | O pedido foi ter no totem o que o `/avaliar` já tem. O menu, o store e o VLibras já existiam |
| A escala multiplica a do totem, em vez de trocar o tamanho | O totem acompanha o tamanho da tela com o `clamp`; um percentual fixo apagaria isso. Com a variável, os níveis valem igual nos dois lugares e ficam num lugar só |
| O texto volta ao Normal a cada reinício | No totem, o próximo paciente não herda nada do anterior, nem a escolha dele |

## Ferramentas e skills usadas

- Claude Code e o painel de navegador dele, com a API local.

## O que mudou em relação ao plano

- O registro de 26/11 (o 02) deixou o menu "Acessibilidade" e o VLibras fora do totem, porque ele tem a própria escala e não guarda nada entre pacientes. Agora os dois valem no totem: a escala dele é multiplicada pela escolhida, e o tamanho volta ao Normal no reinício.

## Pendências e dúvidas

- O VLibras guarda no `localStorage` do aparelho o estado da janela dele (aberta ou fechada, avatar e velocidade). No totem, se um paciente deixar a janela aberta, o próximo a encontra aberta. Não há dado da pesquisa nisso.

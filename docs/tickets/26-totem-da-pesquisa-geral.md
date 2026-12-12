# 26 — Totem da pesquisa geral

**Issue:** [#68](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/68). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** Um totem para todos os setores, em `/totem`, sem setor: a pesquisa geral (a do `/avaliar`, em que a pessoa escolhe os setores por onde passou) num tablet ou totem da recepção ou da saída do hospital, com o comportamento que o totem de um setor já tem.

Hoje o hospital só tem o totem por setor (`/totem/:setor`). Ele recomeça sozinho: "Ainda está aí?" depois de 60 s sem toque e reinício 10 s depois, conferido na demonstração pública em 07/12/2026. Para ter um aparelho só para todos os setores, a única opção é abrir o `/avaliar`, que foi feito para o celular do paciente. Ele não recomeça sozinho: se alguém começa a avaliação e vai embora, a tela fica parada para sempre, com as respostas à vista de quem vier depois. Também não tem tela cheia, não mantém a tela acesa e grava as avaliações como `WEB`.

Os tempos do totem vêm da API (ticket 33 de lá, GabrielPittaBr/fhdod-satisfacao-api#73), como no totem do setor.

**Bloqueado por:** API 33 — Tempos do totem na pesquisa geral ([GabrielPittaBr/fhdod-satisfacao-api#73](https://github.com/GabrielPittaBr/fhdod-satisfacao-api/issues/73), PR #75 de lá), `done` na `develop` de lá.

**Status:** done

**Critérios de aceite:**

- [x] Rota `/totem`: a pesquisa geral no modo totem, como o `/totem/:setor`. Tela cheia ao primeiro toque, tela sempre acesa, sem zoom nem menu de contexto, `canal: 'TOTEM'` nas gravações e no envio, data de hoje e turno da hora (sem as duas telas), telefone só na avaliação baixa, agradecimento que recomeça sozinho em `totem.reinicioSegundos` e "Ainda está aí?" depois de `totem.inatividadeSegundos` sem toque, com os mesmos 10 s de aviso.
- [x] O comportamento do totem sai do `TotemPage` e fica num lugar só, usado por `/totem` e por `/totem/:setor`: limite de tempo, aviso, reinício e modo do aparelho. As duas telas não podem divergir.
- [x] Recomeçar apaga tudo da memória do aparelho, como o totem do setor já faz: respostas, setores escolhidos, comentário e telefone digitados, e o tamanho do texto, que volta ao normal. O comentário que já tinha sido confirmado segue para a API antes, como o `useComplemento` já faz. O que já foi gravado continua na API e aparece no painel como avaliação interrompida.
- [x] Aproveitando a mudança: o limite passa a contar pela hora do último toque, e não só pelo `setTimeout`, que para quando a tela apaga ou o navegador pausa a página. Ao voltar (`visibilitychange`, `pageshow` e `focus`), se já passou o limite mais o aviso, a avaliação recomeça direto, sem mostrar as respostas da pessoa anterior nem o "Sim, continuar". Vale para os dois totens.
- [x] Em Setores, ao lado do link geral (`/avaliar`), aparece o "Link do totem geral" (`/totem`), com o botão de copiar, como o "Link do totem" de cada setor.
- [x] A Ajuda, no tópico "O totem", diz qual link abrir em cada aparelho do hospital: `/totem` num aparelho para todos os setores e `/totem/<setor>` num aparelho de um setor só. Diz também que o `/avaliar` e o `/s/<setor>` são para o celular do paciente e, por isso, não recomeçam sozinhos.
- [x] Testes do fluxo geral no totem (`fluxo-geral.test.ts`): canal `TOTEM`, sem as telas de data e turno, telefone só na avaliação baixa e reinício com uma chave nova. E testes do limite com relógio simulado: aviso no tempo certo, toque reinicia a contagem, reinício quando o aviso acaba, e volta de página escondida depois do limite mais o aviso recomeça sem aviso.
- [x] O totem geral funciona em tablet deitado e em pé, em 1366×768 e num totem vertical de 1080×1920, sem rolagem horizontal, com toque, mouse e teclado, e passa pela revisão da skill `web-design-guidelines`.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

**Fora deste ticket:**

- **Recomeçar sozinho no `/avaliar` e no `/s/:setor`**: no celular do paciente, quem troca de aplicativo e volta perderia o lugar onde estava. Nos aparelhos do hospital, a solução é o link do totem.
- **Arrumar a tela de abertura depois de um tempo parada**, fechando o menu "Acessibilidade" e voltando o texto ao tamanho normal: hoje isso só acontece quando uma avaliação recomeça.
- **Mudar os tempos do totem pelo painel**: entra com a tela de configurações da fase 2.

**Branch:** `feat/26-totem-da-pesquisa-geral`, criada a partir da `develop` atualizada. O PR volta para a `develop`.

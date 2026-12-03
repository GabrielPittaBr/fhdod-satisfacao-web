# 22 — Respostas em cartões, legíveis no celular e no computador

**Issue:** [#36](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/36). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** A lista de Respostas é uma tabela de oito colunas: atendimento, setor, canal, nota de 0 a 10, classificação, comentário e retorno, enviada em e o botão "Ver". No computador (1366×768), a linha não cabe e o "Ver" fica cortado. No celular (360×740), só aparecem o atendimento e o setor, e o resto fica escondido numa rolagem para o lado.

Este ticket troca a tabela por uma lista de cartões, como a de Pedidos de retorno, com tudo à vista nos dois tamanhos. Cada cartão mostra:

- o setor, em destaque, e o dia e o turno do atendimento;
- a nota de 0 a 10 em número grande, com o selo da classificação (`SeloClassificacao`);
- o canal (Celular ou computador, ou Totem), com ícone;
- "Comentou" e "Pediu retorno", com os ícones de hoje, quando houver;
- "Enviada em", menor.

O cartão inteiro abre o detalhe, o mesmo de hoje. Não sobra botão para cortar.

**Fora deste ticket:** o começo do comentário no cartão e os rostinhos das notas de 1 a 5 no cartão. Os dois precisariam de um campo novo na lista da API.

**Bloqueado por:** Nenhum — pode começar já.

**Status:** done

**Critérios de aceite:**

- [x] 360×740: um cartão por linha, sem rolagem para o lado na página nem dentro do bloco. 1366×768: os cartões em grade, com nada cortado. A grade se arruma pelo `@container`, para continuar certa com o texto em 115% e 130% (menu Acessibilidade).
- [x] O cartão abre o detalhe com toque, clique e teclado (Enter e espaço), com foco visível, e se apresenta ao leitor de tela como "Ver a resposta 234". A lista é uma lista (`ul` e `li`).
- [x] A ordenação, que hoje é pelo cabeçalho da tabela, vai para um "Ordenar por" acima da lista, com as mesmas opções (atendimento, envio e nota) e a mesma chamada à API (`ordenarPor` e `ordem`).
- [x] Filtros, contagem ("190 respostas encontradas"), paginação e detalhe continuam como estão.
- [x] Só as cores do `globals.css`: a nota de 0 a 10 não ganha as cores da escala de 1 a 5, e a classificação continua no selo.
- [x] A `descricao` de Respostas no menu e na Ajuda ("uma por linha", "Toque numa linha") passa a falar dos cartões.
- [x] Testes: o "Ordenar por" manda `ordenarPor` e `ordem` certos para a API de mentira.
- [x] A tela funciona em 360×740 e em 1366×768, sem rolagem horizontal, com toque, mouse e teclado, e passa pela revisão da skill `web-design-guidelines`. O PR leva os prints dos dois tamanhos. *Adaptado: a skill não estava disponível na sessão; a revisão foi feita à mão, com os pontos das revisões anteriores (ver o registro). Os prints estão em `prints-ticket-22/`, fora do Git.*
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

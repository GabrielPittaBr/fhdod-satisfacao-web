# Respostas em cartões, legíveis no celular e no computador

03/12/2026 · Agente (Claude Code)

> Ticket [22](../tickets/22-respostas-em-cartoes.md), issue [#36](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/36). Só no front, com o contrato atual da API.
>
> A lista de Respostas era uma tabela de oito colunas: no computador, o "Ver" ficava cortado; no celular, só se viam o atendimento e o setor. Agora cada resposta é um cartão, com tudo à vista nos dois tamanhos, e o cartão inteiro abre o detalhe.

## O que foi feito

- **Cartões** (`CartaoDaResposta`, em `RespostasPage.tsx`): o setor em destaque, o dia e o turno do atendimento, a nota de 0 a 10 em número grande, o selo da classificação, o canal com ícone (`MonitorSmartphone` para "Celular ou computador", `Tablet` para o totem), "Comentou" e "Pediu retorno" quando houver e o "Enviada em", menor. A lista é um `ul`, com um `li` por resposta.
- **O cartão é o botão:** um `<button>` com o cartão inteiro dentro abre o detalhe com toque, clique, Enter e espaço, com o anel de foco dos campos. Para o leitor de tela, ele se chama "Ver a resposta 982" (`aria-label`), e o conteúdo do cartão é a descrição do botão (`aria-describedby`). A nota tem o "de 0 a 10" escrito só para o leitor de tela.
- **Grade pelo `@container`:** um cartão por linha até 42rem de lista, dois a partir daí, três a partir de 64rem. Como o container mede em rem, a grade se arruma sozinha com o texto em 115% e 130%.
- **"Ordenar por"** acima da lista, ao lado da contagem, com as seis opções de antes (envio, atendimento e nota, cada um nos dois sentidos). As opções ficam em `features/respostas/ordenacao.ts`, e a escolhida vai para o endereço (`?ordenar=nota-menor`), como os filtros. Mudar a ordem volta para a primeira página.
- **Foco ao fechar o detalhe:** o `Sheet` do detalhe ganhou o `useVoltaDoFoco`, e o foco volta ao cartão que o abriu. Antes, caía no `<body>`. Ganhou também o `overscroll-contain`, como os outros diálogos.
- **Textos:** a descrição da página e a do menu (que a Ajuda também mostra) falam dos cartões. O plano do front descreve a lista nova.
- **Testes** (`ordenacao.test.ts`, 8 novos): cada opção do "Ordenar por" manda o `ordenarPor` e a `ordem` certos para a API de mentira; sem escolha, ou com um valor desconhecido, vale o envio mais recente.

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| O cartão inteiro é um `<button>`, e não um link esticado sobre o cartão | O critério pede que o cartão se apresente como "Ver a resposta N" e abra com Enter e espaço. O botão nativo faz os dois sem código de teclado, e o resto do cartão chega ao leitor de tela pela descrição |
| A ordem no endereço, e não só no estado da página | Os filtros de Respostas já moram no endereço: quem copia o link, ou volta pelo navegador, vê a mesma lista na mesma ordem |
| Opções com sentido escrito ("Nota, da menor para a maior"), e não um campo de coluna e outro de sentido | Uma escolha só, num campo nativo, é mais rápida no celular, e o texto diz o que vai aparecer primeiro |
| A nota de 0 a 10 em azul-marinho, sem as cores da escala | As cores do vermelho ao verde são só da escala de 1 a 5 (registros de 10/11 e 11/11). A classificação continua no selo |
| Duas colunas em 1366×768 e três só a partir de 64rem de lista | Com três colunas em 1366, o nome dos setores mais longos quebraria em três linhas; com o texto em 130%, a lista ainda fica em duas |

## Ferramentas e skills usadas

- Claude Code, com o navegador do app (a API e o front locais, a conta de demonstração da Ouvidoria e os dados de demonstração).
- A skill `web-design-guidelines` não estava disponível nesta sessão. A revisão foi feita à mão, com os pontos que as revisões anteriores apontaram: foco visível e devolvido ao fechar, rótulos para o leitor de tela, rolagem contida no painel lateral, números com `numeros` (algarismos de mesma largura), nada que dependa do mouse e área de toque do cartão inteiro.

## Como foi verificado

- **360×740:** um cartão por linha, sem rolagem para o lado na página nem dentro do bloco, nada cortado, também com o texto em 130%.
- **1366×768:** dois cartões por linha, nada cortado e sem rolagem para o lado, com o texto em 100%, 115% e 130%.
- **Teclado:** Enter e espaço abrem o detalhe ("Resposta 982"); Esc fecha, e o foco volta ao cartão, com o anel visível.
- **"Ordenar por":** "Nota, da menor para a maior" pediu `ordenarPor=nps&ordem=asc` à API, as notas vieram em ordem (0, 3, 3, 5, 5) e o endereço ficou com `?ordenar=nota-menor`.
- **Mutação:** com a ordem da "Nota, da menor para a maior" trocada, o teste falhou.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (204 testes) e `pnpm build` passaram.

## O que mudou em relação ao plano

- O plano do front pedia, em Respostas, uma "tabela com filtros, ordenação e paginação". Agora é uma lista em cartões, com o "Ordenar por".
- Nenhuma tela usa mais o TanStack Table (nem o `components/ui/table.tsx`). A dependência ficou, porque o plano a prevê para as tabelas do painel; se nenhuma tabela voltar, ela pode sair do `package.json`.

## Pendências e dúvidas

- **Prints para o PR**, em `prints-ticket-22/`, ao lado dos repositórios (fora do Git): `respostas-1366x768.png` e `respostas-360x740.png`. Entram no PR arrastando as imagens.
- **Revisão `web-design-guidelines`:** vale passar a skill numa sessão em que ela esteja instalada.

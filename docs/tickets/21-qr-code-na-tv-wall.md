# 21 — QR Code da pesquisa geral na TV Wall

**Issue:** [#35](https://github.com/GabrielPittaBr/fhdod-satisfacao-web/issues/35). O número não é o do ticket porque o GitHub numera issues e pull requests na mesma sequência.

**O que construir:** A TV da recepção é vista por muita gente que poderia avaliar o atendimento, mas hoje ela não diz como. Este ticket põe na TV o QR Code da pesquisa geral (`/avaliar`), num lugar fixo que aparece nas três visões: a visão geral, o NPS por setor e os destaques positivos. As visões continuam as mesmas; só ficam um pouco mais estreitas para o QR Code caber.

Proposta: uma coluna fixa à direita da área das visões, com fundo branco, o título "Avalie o seu atendimento", o QR Code, a frase "Aponte a câmera do celular" e o endereço escrito sem o `https://`, para quem não consegue ler o QR Code. A coluna não entra na troca animada das visões: fica parada enquanto elas giram. Outra posição vale se deixar as visões mais legíveis, com o porquê no registro.

**Bloqueado por:** nenhum. Pode começar já.

**Status:** done

**Critérios de aceite:**

- [x] O QR Code leva ao mesmo link geral de Setores (`${window.location.origin}/avaliar`), com o `QRCodeSVG` (qrcode.react) que o painel já usa. O link sai de uma função só, usada por Setores e pela TV.
- [x] O QR Code fica no mesmo lugar nas três visões e em todas as partes do "NPS por setor", sem animação na troca.
- [x] O QR Code ocupa pelo menos um terço da altura da tela (uns 20 cm numa TV de 50"), com os módulos escuros sobre fundo branco e uma margem branca de pelo menos 4 módulos, para o celular ler a uns 2 metros. O tamanho é em rem, para acompanhar o tamanho da TV (`html.tv`). O fundo branco é a exceção ao tema escuro: QR Code claro sobre fundo escuro falha em muitos leitores.
- [x] As três visões cabem na largura que sobra, sem cortar texto e sem reticências: os nomes dos setores, as barras e os números do "NPS por setor" e os três cartões dos destaques.
- [x] Os textos são para o paciente: frases curtas, sem siglas e sem "NPS".
- [x] Teste: o QR Code da TV usa o link da pesquisa geral.
- [ ] Conferido em 1920×1080 e em 3840×2160, como no ticket 08, e com um celular de verdade lendo o QR Code na tela a 2 metros. Os prints e o teste com o celular vão para o registro e para o PR.
  - Falta o celular de verdade a 2 metros: os dois tamanhos foram conferidos no navegador. O porquê e como testar estão no [registro](../registros/2026-12-03-02-qr-code-na-tv-wall.md), em "O que mudou em relação ao plano" e "Pendências e dúvidas".
- [x] A Ajuda, na seção da TV, e o README contam que a TV mostra o QR Code da pesquisa geral.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam, e a entrega fica registrada em `docs/registros/`.

**Fora deste ticket:**

- **Saber quantas avaliações vieram pelo QR Code da TV:** precisaria de uma origem nova na API, porque o canal hoje é só celular ou computador e totem.
- **Esconder o QR Code numa tela**, como a de uma sala só da equipe: precisaria de uma opção por tela na API.

# Compartilhar a mensagem do convite

12/12/2026 · Agente (Claude Code)

> Melhoria do convite de usuário, do ticket [29](../tickets/29-convite-de-usuario.md) (issue #73, já fechada), pedida pelo time sem ticket novo.
>
> A mensagem do convite deixa de ser só copiada: "Compartilhar mensagem" abre o WhatsApp com o texto pronto, ou o e-mail, ou os outros apps do aparelho. O botão direto de copiar fica só no código.

## O que foi feito

- **Janela do convite** (`features/usuarios/components/JanelaDoConvite.tsx`): no passo "1. Mande a mensagem", o "Copiar mensagem" virou "Compartilhar mensagem", um menu com **WhatsApp**, **E-mail**, **Outros apps** e **Copiar mensagem**. O passo "2. Passe o código" continua com "Copiar código".
- **Os links** (`linkDoWhatsApp` e `linkDoEmail`, em `features/usuarios/convite.ts`): o `wa.me/?text=` com a mensagem inteira, e o `mailto:` sem destinatário, com o assunto "Seu acesso ao painel da FHDOD" e a mensagem no corpo.
- **Outros apps:** a folha de compartilhar do aparelho (`navigator.share`), só onde o navegador a tem (celular, Chrome e Edge). Fechar a folha sem escolher não é erro; outra falha avisa e manda usar "Copiar mensagem".
- **Ajuda:** "Convidar alguém" fala de "Compartilhar mensagem".

## Decisões e por quê

| Decisão | Por quê |
| --- | --- |
| A mensagem sai por um menu de compartilhar, e só o código tem o botão direto de copiar | Pedido do time: copiar o texto, trocar de app, colar, voltar e copiar o código era um vaivém. Com o menu, a mensagem vai direto, e o código continua num caminho separado |
| WhatsApp pelo `wa.me`, com a mensagem inteira codificada | É o endereço oficial do WhatsApp para abrir uma conversa com o texto pronto, no celular e no computador. Codificada, o `#` do link do convite não corta a mensagem |
| E-mail sem destinatário | A janela só tem o nome de quem recebe, e quem convida escolhe para onde manda. O código continua fora da mensagem |
| "Outros apps" só aparece onde o navegador tem a folha de compartilhar | Onde ela não existe (o Firefox no computador), o botão não faria nada. O WhatsApp, o e-mail e o copiar funcionam em todo lugar |
| WhatsApp e e-mail são links (`<a>`), com `rel="noreferrer"` | Abrem como link de verdade, pelo teclado e pelo toque, e o WhatsApp não recebe o endereço do painel |
| "Copiar mensagem" continua no menu | Para quem manda por um app que não aparece na lista, ou prefere colar |

## Ferramentas e skills usadas

- Claude Code, lendo a janela do convite, o `copiar` de `lib/salvar.ts` e o menu do "Exportar" do dashboard, que este segue.
- O navegador do Claude Code, com a API de verdade (a do ticket 36 de lá, num banco separado com o `pnpm db:demo`).

## Como foi verificado

- **Testes:** os links do WhatsApp e do e-mail devolvem a mensagem inteira, com o `#` e as quebras de linha, e a janela tem "Compartilhar mensagem" e "Copiar código". `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passam.
- **No navegador, com a API de verdade,** em 1366×768: "Criar usuário" abre a janela, o menu mostra WhatsApp, E-mail e Copiar mensagem, e os links do WhatsApp e do e-mail levam exatamente o texto da prévia, sem o código. O link do convite abre e aceita o código.
- **Em 360×740:** o menu cabe, sem rolagem horizontal.
- **Teclado:** Enter abre o menu com o foco no WhatsApp; Esc fecha só o menu, e o foco volta ao botão.
- **Outros apps,** com a folha de compartilhar simulada: cancelar não avisa nada; a recusa mostra o aviso.

## O que mudou em relação ao plano

- O critério do ticket 29 pedia "Copiar mensagem" ao lado da prévia. Ele continua, agora como uma opção de "Compartilhar mensagem".

## Pendências e dúvidas

- Falta abrir o WhatsApp de verdade num celular pelo menu, e a folha de compartilhar num aparelho. O navegador do Claude Code não tem a folha e bloqueia a área de transferência.

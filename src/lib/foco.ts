// A volta do foco ao fechar um diálogo do painel.
import { useRef } from 'react'

/**
 * Os diálogos do painel abrem pelo estado da página, sem o `DialogTrigger`, e o Radix só devolve o foco ao gatilho
 * dele: ao fechar, o foco caía no `<body>`, e quem usa o teclado voltava para o começo da página. Com estes dois
 * eventos no `DialogContent`, o foco volta ao botão que abriu o diálogo (o "Novo...", o lápis da linha, o "Links e
 * QR Code"), se o botão ainda estiver na tela. Se ele saiu enquanto o diálogo estava aberto, o foco vai para o
 * elemento da `reserva`, quando a tela tem uma.
 */
export function useVoltaDoFoco(reserva?: () => HTMLElement | null) {
  const origem = useRef<Element | null>(null)
  return {
    onOpenAutoFocus: () => {
      origem.current = document.activeElement
    },
    onCloseAutoFocus: (evento: Event) => {
      const botao = origem.current
      const aindaNaTela = botao instanceof HTMLElement && botao.isConnected && botao !== document.body
      const destino = aindaNaTela ? botao : reserva?.()
      if (!destino) return
      evento.preventDefault()
      destino.focus()
    },
  }
}

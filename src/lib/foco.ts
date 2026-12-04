// A volta do foco ao fechar um diálogo do painel.
import { useRef } from 'react'

/**
 * Os diálogos do painel abrem pelo estado da página, sem o `DialogTrigger`, e o Radix só devolve o foco ao gatilho
 * dele: ao fechar, o foco caía no `<body>`, e quem usa o teclado voltava para o começo da página. Com estes dois
 * eventos no `DialogContent`, o foco volta ao botão que abriu o diálogo (o "Novo...", o lápis da linha, o "Links e
 * QR Code"), se o botão ainda estiver na tela.
 */
export function useVoltaDoFoco() {
  const origem = useRef<Element | null>(null)
  return {
    onOpenAutoFocus: () => {
      origem.current = document.activeElement
    },
    onCloseAutoFocus: (evento: Event) => {
      const botao = origem.current
      if (!(botao instanceof HTMLElement) || !botao.isConnected || botao === document.body) return
      evento.preventDefault()
      botao.focus()
    },
  }
}

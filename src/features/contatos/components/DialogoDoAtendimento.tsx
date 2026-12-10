import { useId, useState } from 'react'
import { JanelaDoFormulario } from '@/components/crud'
import { Button } from '@/components/ui/button'
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { PedidoRetorno } from '@/lib/api/tipos'
import { FormularioDaDevolucao } from './FormularioDaDevolucao'
import { FormularioDaLigacao } from './FormularioDaLigacao'
import { FormularioDoEncerramento } from './FormularioDoEncerramento'

/** As ações que abrem um diálogo com formulário. */
export type AcaoComDialogo = 'ligacao' | 'encerrar' | 'devolver' | 'liberar'

/** Depois de uma ligação atendida: encerrar já, ou ficar com o pedido para ligar de novo. */
function OfertaDoEncerramento({ aoEncerrar, aoFechar }: { aoEncerrar: () => void; aoFechar: () => void }) {
  const idDoTexto = useId()
  return (
    <div className="grid gap-4">
      <DialogHeader className="pr-8">
        <DialogTitle>Ligação registrada</DialogTitle>
        <DialogDescription>
          <span id={idDoTexto}>
            A ligação está no histórico. Se não falta mais nada, encerre o pedido. Se vai ligar de novo, ele
            continua com você.
          </span>
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={aoFechar}>
          Agora não
        </Button>
        {/* o botão que tinha o foco saiu da janela com o formulário: o foco continua no próximo passo */}
        <Button type="button" autoFocus aria-describedby={idDoTexto} onClick={aoEncerrar}>
          Encerrar o pedido agora
        </Button>
      </DialogFooter>
    </div>
  )
}

/**
 * Os diálogos do atendimento, numa janela só: da ligação atendida se passa ao encerramento sem fechar e abrir outra,
 * e o foco, no fim, volta ao botão do cartão. Um toque fora da janela não a fecha, para não perder o que foi escrito.
 */
export function DialogoDoAtendimento({
  acao,
  pedido,
  aoAgir,
  aoFechar,
  focoReserva,
}: {
  acao: AcaoComDialogo
  pedido: PedidoRetorno
  aoAgir: (id: number) => void
  aoFechar: () => void
  focoReserva: () => HTMLElement | null
}) {
  const [passo, setPasso] = useState<'inicio' | 'oferta' | 'encerramento'>('inicio')
  const comum = { pedido, aoAgir, aoFechar }

  function conteudo() {
    if (passo === 'encerramento') return <FormularioDoEncerramento desfecho="CONTATO_FEITO" {...comum} />
    if (passo === 'oferta') {
      return <OfertaDoEncerramento aoEncerrar={() => setPasso('encerramento')} aoFechar={aoFechar} />
    }
    if (acao === 'encerrar') return <FormularioDoEncerramento {...comum} />
    if (acao === 'ligacao') {
      return (
        <FormularioDaLigacao
          aoRegistrar={(atendeu) => (atendeu ? setPasso('oferta') : aoFechar())}
          {...comum}
        />
      )
    }
    return <FormularioDaDevolucao liberando={acao === 'liberar'} {...comum} />
  }

  return (
    <JanelaDoFormulario
      aberta
      aoFechar={aoFechar}
      focoReserva={focoReserva}
      onInteractOutside={(evento) => evento.preventDefault()}
    >
      {conteudo()}
    </JanelaDoFormulario>
  )
}

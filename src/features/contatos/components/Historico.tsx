import { Consulta } from '@/components/layout/Pagina'
import type { PassoDoRetorno, PedidoRetornoDetalhe } from '@/lib/api/tipos'
import { diaEHoraDeBrasilia } from '@/lib/format'
import { ROTULO_DESFECHO } from '@/lib/rotulos'
import { oQueFoiFeito } from '../atendimento'
import { useHistorico } from '../hooks/usePedidos'

/** Um passo: quem fez, o quê, quando e o que foi escrito. */
function Passo({ passo, desfecho }: { passo: PassoDoRetorno; desfecho?: string }) {
  return (
    <li className="grid gap-1 border-l-2 border-border pl-3">
      <p className="text-pretty">
        <strong className="font-semibold">{passo.usuario.nome}</strong> {oQueFoiFeito(passo)}
        {desfecho && `: ${desfecho}`}
      </p>
      {passo.observacao && (
        <p className="rounded-md bg-muted px-3 py-2 wrap-anywhere whitespace-pre-wrap">{passo.observacao}</p>
      )}
      <time dateTime={passo.em} className="numeros text-sm text-muted-foreground">
        {diaEHoraDeBrasilia(passo.em)}
      </time>
    </li>
  )
}

/** Os passos do atendimento, do mais antigo para o mais recente. */
export function ListaDoHistorico({ pedido }: { pedido: PedidoRetornoDetalhe }) {
  const desfecho = pedido.encerramento && ROTULO_DESFECHO[pedido.encerramento.desfecho]
  return (
    <ol aria-label="Histórico, do passo mais antigo para o mais recente" className="grid gap-4">
      {pedido.historico.map((passo, i) => (
        <Passo
          key={i}
          passo={passo}
          desfecho={passo.evento === 'ENCERROU' && desfecho ? desfecho : undefined}
        />
      ))}
    </ol>
  )
}

/** O histórico de um pedido, lido da API quando a pessoa o abre e de novo a cada ação no pedido. */
export function Historico({ id }: { id: number }) {
  const consulta = useHistorico(id)
  return (
    <Consulta
      consulta={consulta}
      altura="h-24"
      vazio={({ historico }) => historico.length === 0}
      textoVazio="Ninguém assumiu este pedido até agora."
    >
      {(pedido) => <ListaDoHistorico pedido={pedido} />}
    </Consulta>
  )
}

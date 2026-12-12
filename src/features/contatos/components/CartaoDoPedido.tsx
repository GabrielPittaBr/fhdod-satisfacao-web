import { ChevronDown, Eye, Hand, Phone, PhoneCall } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { SeloClassificacao, SeloComentario } from '@/components/Selos'
import { Button } from '@/components/ui/button'
import { mensagemGeral } from '@/lib/api/erro'
import type { PedidoRetorno } from '@/lib/api/tipos'
import { dataCurta, dataHoraDeBrasilia, mascararTelefone } from '@/lib/format'
import { ROTULO_DESFECHO, ROTULO_STATUS_RETORNO } from '@/lib/rotulos'
import { useSalvar } from '@/lib/salvar'
import { cn } from '@/lib/utils'
import { assumirPedido } from '../api'
import {
  acoesDoPedido,
  idDoPedido,
  idDoTelefone,
  semTelefone,
  situacaoDoPedido,
  type QuemAtende,
} from '../atendimento'
import type { AcaoComDialogo } from './DialogoDoAtendimento'
import { Historico } from './Historico'

/** O número completo, com o link de ligar. Aparece no lugar do botão "Revelar telefone", e o foco vem com ele. */
function TelefoneRevelado({ id, telefone, focar }: { id: string; telefone: string; focar: boolean }) {
  const link = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    // só se o foco se perdeu com o botão: quem já foi para outro cartão continua lá
    if (focar && document.activeElement === document.body) link.current?.focus()
  }, [focar])
  return (
    <a
      ref={link}
      id={id}
      href={`tel:+55${telefone}`}
      className="numeros flex min-h-10 scroll-mt-24 scroll-mb-28 items-center gap-2 rounded-md text-lg font-semibold underline-offset-4 hover:underline"
    >
      <Phone aria-hidden className="size-4" />
      {mascararTelefone(telefone)}
    </a>
  )
}

/**
 * Um pedido de retorno: quem pediu, em que pé está o atendimento e o que a pessoa da tela pode fazer nele. As ações
 * com formulário e a confirmação do telefone abrem na página, para o diálogo não sumir se o pedido sair da lista.
 */
export function CartaoDoPedido({
  pedido,
  quem,
  telefone,
  revelando,
  aoRevelar,
  aoAbrir,
  aoAgir,
}: {
  pedido: PedidoRetorno
  quem: QuemAtende
  /** o número completo, se a pessoa já o revelou nesta tela */
  telefone?: string
  revelando: boolean
  aoRevelar: () => void
  aoAbrir: (acao: AcaoComDialogo) => void
  /** a API respondeu, aceitando ou recusando: a lista vai mudar */
  aoAgir: (id: number) => void
}) {
  const acoes = acoesDoPedido(pedido, quem)
  const [historicoAberto, setHistoricoAberto] = useState(false)
  // o cartão já nasceu com o número (a pessoa voltou à aba): o foco fica onde está
  const [nasceuRevelado] = useState(telefone !== undefined)
  const idDoHistorico = useId()
  const titulo = idDoPedido(pedido.id)
  const { encerramento } = pedido

  const assumir = useSalvar(() => assumirPedido(pedido.id), {
    recarregar: ['contatos'],
    sucesso: 'Pedido assumido. Ele está em "Comigo".',
    aoConcluir: () => aoAgir(pedido.id),
    aoFalhar: (erro) => {
      aoAgir(pedido.id)
      toast.error(mensagemGeral(erro, 'Não deu para assumir o pedido agora.'))
    },
  })

  return (
    <li className="grid gap-4 rounded-lg border p-4">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={titulo} tabIndex={-1} className="scroll-mt-24 scroll-mb-28 font-semibold wrap-anywhere">
              {pedido.setor}
            </h2>
            <SeloClassificacao valor={pedido.classificacao} />
            <span className="rounded-md border border-input/50 px-1.5 text-xs leading-6 font-medium">
              {ROTULO_STATUS_RETORNO[pedido.status]}
            </span>
          </div>
          <p className="numeros mt-1.5 font-medium text-pretty wrap-anywhere">
            {situacaoDoPedido(pedido, quem.id)}
          </p>
          <p className="numeros mt-1 text-sm text-muted-foreground">
            Atendimento em {dataCurta(pedido.dataAtendimento)}. Nota de recomendação {pedido.nps}. Pedido
            feito em {dataHoraDeBrasilia(pedido.consentimentoEm)}.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 md:items-end">
          {acoes.revelar && telefone ? (
            <TelefoneRevelado id={idDoTelefone(pedido.id)} telefone={telefone} focar={!nasceuRevelado} />
          ) : (
            <>
              <p className="numeros text-lg font-semibold">
                <span aria-hidden>{pedido.telefoneMascarado}</span>
                <span className="sr-only">Telefone terminado em {pedido.telefoneMascarado.slice(-4)}</span>
              </p>
              {acoes.revelar ? (
                <Button variant="outline" disabled={revelando} aria-describedby={titulo} onClick={aoRevelar}>
                  <Eye aria-hidden />
                  {revelando ? 'Revelando…' : 'Revelar telefone'}
                </Button>
              ) : (
                <p className="text-sm text-pretty text-muted-foreground md:max-w-48 md:text-right">
                  {semTelefone(pedido, quem)}
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {encerramento && (
        <div className="rounded-lg border bg-muted p-3">
          <p className="text-sm font-semibold">{ROTULO_DESFECHO[encerramento.desfecho]}</p>
          <p className="mt-1 wrap-anywhere whitespace-pre-wrap">{encerramento.mensagem}</p>
        </div>
      )}

      <div>
        {pedido.comentario ? (
          <p className="flex flex-wrap items-start gap-2">
            <SeloComentario tipo={pedido.comentario.tipo} />
            <span className="min-w-0 flex-1 basis-60 wrap-anywhere">{pedido.comentario.texto}</span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Não deixou comentário.</p>
        )}
        <Link
          to={`/painel/respostas?periodo=90d&resposta=${pedido.respostaId}`}
          className="mt-1 inline-flex min-h-9 items-center text-sm font-semibold text-primary underline underline-offset-4 hover:no-underline"
        >
          Ver a resposta completa
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t pt-3">
        {acoes.assumir && (
          <Button
            disabled={assumir.isPending}
            aria-describedby={titulo}
            onClick={() => assumir.mutate(undefined)}
          >
            <Hand aria-hidden />
            {assumir.isPending ? 'Assumindo…' : 'Assumir'}
          </Button>
        )}
        {acoes.registrarLigacao && (
          <Button aria-describedby={titulo} onClick={() => aoAbrir('ligacao')}>
            <PhoneCall aria-hidden />
            Registrar ligação
          </Button>
        )}
        {acoes.encerrar && (
          <Button variant="outline" aria-describedby={titulo} onClick={() => aoAbrir('encerrar')}>
            Encerrar
          </Button>
        )}
        {acoes.devolver && (
          <Button variant="outline" aria-describedby={titulo} onClick={() => aoAbrir('devolver')}>
            Devolver para a fila
          </Button>
        )}
        {acoes.liberar && (
          <Button variant="outline" aria-describedby={titulo} onClick={() => aoAbrir('liberar')}>
            Liberar
          </Button>
        )}
        <Button
          variant="ghost"
          aria-describedby={titulo}
          aria-expanded={historicoAberto}
          aria-controls={historicoAberto ? idDoHistorico : undefined}
          onClick={() => setHistoricoAberto(!historicoAberto)}
        >
          Ver histórico
          <ChevronDown aria-hidden className={cn('transition-transform', historicoAberto && 'rotate-180')} />
        </Button>
      </div>

      {historicoAberto && (
        <div id={idDoHistorico}>
          <Historico id={pedido.id} />
        </div>
      )}
    </li>
  )
}

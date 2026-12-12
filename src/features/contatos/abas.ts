// As abas dos pedidos de retorno. A aba mora no endereço (/painel/contatos?aba=fila): o link pode ser mandado a
// outra pessoa, e o "voltar" do navegador volta à aba de antes.
import type { StatusRetorno } from '@/lib/api/tipos'
import { numero } from '@/lib/format'
import type { FiltrosDaLista } from './api'

interface DadosDaAba {
  id: string
  rotulo: string
  /** o que a aba pede ao `GET /contatos` */
  filtros: FiltrosDaLista
  /** o que vem depois do número, para um e para vários: "1 pedido na fila", "3 pedidos na fila" */
  contagem: readonly [um: string, varios: string]
  /** com a aba vazia, o que faz um pedido aparecer nela */
  vazia: string
}

const status = (...lista: StatusRetorno[]) => lista.join(',')

export const ABAS = [
  {
    id: 'fila',
    rotulo: 'Na fila',
    filtros: { status: status('NOVO', 'PENDENTE') },
    contagem: ['pedido na fila', 'pedidos na fila'],
    vazia: 'Quando alguém deixar o telefone na pesquisa, o pedido aparece aqui.',
  },
  {
    id: 'comigo',
    rotulo: 'Comigo',
    filtros: { meus: true },
    contagem: ['pedido com você', 'pedidos com você'],
    vazia: 'Assuma um pedido em "Na fila" para ele aparecer aqui.',
  },
  {
    id: 'atendimento',
    rotulo: 'Em atendimento',
    filtros: { status: status('EM_ATENDIMENTO') },
    contagem: ['pedido em atendimento', 'pedidos em atendimento'],
    vazia: 'Os pedidos aparecem aqui enquanto alguém está com eles.',
  },
  {
    id: 'encerrados',
    rotulo: 'Encerrados',
    filtros: { status: status('RESOLVIDO') },
    contagem: ['pedido encerrado', 'pedidos encerrados'],
    vazia: 'Os pedidos encerrados aparecem aqui, com a mensagem de quem atendeu.',
  },
  {
    id: 'todos',
    rotulo: 'Todos',
    filtros: {},
    contagem: ['pedido de retorno', 'pedidos de retorno'],
    vazia: 'Quando alguém deixar o telefone na pesquisa, o pedido aparece aqui.',
  },
] as const satisfies readonly DadosDaAba[]

export type Aba = (typeof ABAS)[number]['id']

export const dadosDaAba = (aba: Aba): DadosDaAba => ABAS.find(({ id }) => id === aba)!

/** A aba do `?aba=`; `null` sem ela ou com um valor que não existe (endereço digitado ou cortado à mão). */
export const abaDoEndereco = (valor: string | null): Aba | null =>
  ABAS.find(({ id }) => id === valor)?.id ?? null

/** Sem aba no endereço: quem está com algum pedido continua de onde parou, e quem não está vai para a fila. */
export const abaDeEntrada = (pedidosComigo: number): Aba => (pedidosComigo > 0 ? 'comigo' : 'fila')

/** "3 pedidos na fila, do mais recente para o mais antigo", ou "Nenhum pedido com você". */
export function contagemDaAba(aba: Aba, total: number) {
  const [um, varios] = dadosDaAba(aba).contagem
  if (total === 0) return `Nenhum ${um}`
  return total === 1 ? `1 ${um}` : `${numero(total)} ${varios}, do mais recente para o mais antigo`
}

// O "Ordenar por" da lista de respostas. Quem ordena é a API: cada opção é só o `ordenarPor` e a `ordem` que vão
// no pedido, e a escolhida fica no endereço (`?ordenar=nota-menor`), como os filtros da página.
import type { FiltrosRespostas } from '@/lib/api/tipos'

export type Ordenacao = Required<Pick<FiltrosRespostas, 'ordenarPor' | 'ordem'>>

/** As opções, na ordem do "Ordenar por". A primeira é a padrão: o envio mais recente primeiro. */
export const ORDENACOES = [
  { valor: 'envio-recente', rotulo: 'Envio, das mais recentes', ordenarPor: 'enviadoEm', ordem: 'desc' },
  { valor: 'envio-antigo', rotulo: 'Envio, das mais antigas', ordenarPor: 'enviadoEm', ordem: 'asc' },
  {
    valor: 'atendimento-recente',
    rotulo: 'Atendimento, dos mais recentes',
    ordenarPor: 'dataAtendimento',
    ordem: 'desc',
  },
  {
    valor: 'atendimento-antigo',
    rotulo: 'Atendimento, dos mais antigos',
    ordenarPor: 'dataAtendimento',
    ordem: 'asc',
  },
  { valor: 'nota-menor', rotulo: 'Nota, da menor para a maior', ordenarPor: 'nps', ordem: 'asc' },
  { valor: 'nota-maior', rotulo: 'Nota, da maior para a menor', ordenarPor: 'nps', ordem: 'desc' },
] as const satisfies readonly ({ valor: string; rotulo: string } & Ordenacao)[]

export type OpcaoDeOrdenacao = (typeof ORDENACOES)[number]

/** A opção do endereço; sem ela, ou com uma que não existe (endereço digitado à mão), a padrão. */
export function ordenacaoPedida(valor: string | null): OpcaoDeOrdenacao {
  return ORDENACOES.find((opcao) => opcao.valor === valor) ?? ORDENACOES[0]
}

// Os filtros do dashboard moram na URL: a mesma visão pode ser compartilhada
// e a exportação sai exatamente com o que está na tela.
import { isValid, parseISO, startOfMonth, subDays } from 'date-fns'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { Canal, FiltrosDashboard } from '@/lib/api/tipos'
import { isoDoDia } from '@/lib/format'

export const PERIODOS = {
  hoje: 'Hoje',
  '7d': 'Últimos 7 dias',
  '30d': 'Últimos 30 dias',
  '90d': 'Últimos 90 dias',
  mes: 'Este mês',
  datas: 'Escolher datas',
} as const
export type Periodo = keyof typeof PERIODOS

const DIAS: Partial<Record<Periodo, number>> = { hoje: 0, '7d': 6, '30d': 29, '90d': 89 }
// A API recusa (400) data que não existe e ID que não é um inteiro positivo. Um endereço digitado ou
// cortado à mão cai no padrão, em vez de deixar o painel inteiro com erro.
const ehData = (valor: string | null): valor is string =>
  !!valor && /^\d{4}-\d{2}-\d{2}$/.test(valor) && isValid(parseISO(valor))

/** O ID de um filtro da URL, ou `undefined` se não for um inteiro positivo. */
export const lerId = (valor: string | null) => {
  const id = Number(valor)
  return Number.isSafeInteger(id) && id > 0 ? id : undefined
}

/**
 * O primeiro e o último dia do período, em "AAAA-MM-DD". Em "Escolher datas", os da URL, em ordem; sem eles,
 * os últimos 30 dias. Usado também pelo registro de ações.
 */
export function datasDoPeriodo(periodo: Periodo, params: URLSearchParams) {
  const hoje = new Date()
  let inicio = isoDoDia(periodo === 'mes' ? startOfMonth(hoje) : subDays(hoje, DIAS[periodo] ?? 29))
  let fim = isoDoDia(hoje)
  if (periodo === 'datas') {
    const [de, ate] = [params.get('inicio'), params.get('fim')]
    if (ehData(de)) inicio = de
    if (ehData(ate)) fim = ate
    if (inicio > fim) [inicio, fim] = [fim, inicio]
  }
  return { inicio, fim }
}

export function lerFiltros(params: URLSearchParams): { periodo: Periodo; filtros: FiltrosDashboard } {
  const pedido = params.get('periodo') ?? '30d'
  const periodo: Periodo = pedido in PERIODOS ? (pedido as Periodo) : '30d'
  const canal = params.get('canal')
  return {
    periodo,
    filtros: {
      ...datasDoPeriodo(periodo, params),
      base: params.get('base') === 'envio' ? 'ENVIO' : 'ATENDIMENTO',
      setorId: lerId(params.get('setor')),
      turnoId: lerId(params.get('turno')),
      canal: canal === 'WEB' || canal === 'TOTEM' ? (canal as Canal) : undefined,
    },
  }
}

/** Os parâmetros da URL e o `alterar`, que troca só os que mudaram: null ou '' tira o filtro da URL. */
export function useParametros() {
  const [params, setParams] = useSearchParams()

  function alterar(mudancas: Record<string, string | null>) {
    setParams(
      (atuais) => {
        const novos = new URLSearchParams(atuais)
        for (const [chave, valor] of Object.entries(mudancas)) {
          if (valor) novos.set(chave, valor)
          else novos.delete(chave)
        }
        return novos
      },
      { replace: true },
    )
  }

  return { params, alterar }
}

export function useFiltros() {
  const { params, alterar } = useParametros()
  const texto = params.toString()
  const lidos = useMemo(() => lerFiltros(new URLSearchParams(texto)), [texto])
  return { ...lidos, params, alterar }
}

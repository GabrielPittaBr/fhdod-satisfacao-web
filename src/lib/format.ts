// Datas, números e telefone no formato brasileiro.
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale/pt-BR'
import type { Granularidade } from '@/lib/api/tipos'

/** "AAAA-MM-DD" do dia local. */
export const isoDoDia = (data = new Date()) => format(data, 'yyyy-MM-dd')

/** 10/11/2026 */
export const dataCurta = (iso: string) => format(parseISO(iso), 'dd/MM/yyyy')

/** 10/11 */
export const diaMes = (iso: string) => format(parseISO(iso), 'dd/MM')

/** 10/11/2026 às 14:32 */
export const dataHora = (iso: string) => format(parseISO(iso), "dd/MM/yyyy 'às' HH:mm")

/** 14:32 */
export const hora = (data: Date | string) => format(typeof data === 'string' ? parseISO(data) : data, 'HH:mm')

const relogioDeBrasilia = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** 28/11/2026 às 10:42, no horário de Brasília, qualquer que seja o fuso do aparelho. */
export function dataHoraDeBrasilia(iso: string) {
  const partes = Object.fromEntries(
    relogioDeBrasilia.formatToParts(new Date(iso)).map((parte) => [parte.type, parte.value]),
  )
  return `${partes.day}/${partes.month}/${partes.year} às ${partes.hour}:${partes.minute}`
}

/** 18:40, no horário de Brasília, qualquer que seja o fuso do aparelho. */
export const horaDeBrasilia = (iso: string) => dataHoraDeBrasilia(iso).slice(-5)

/**
 * 06/12 às 14:20, no horário de Brasília. O ano só aparece quando não é o de agora: em janeiro, o pedido de
 * dezembro vira "28/12/2026 às 14:20".
 */
export function diaEHoraDeBrasilia(iso: string, agora = new Date()) {
  const completa = dataHoraDeBrasilia(iso)
  const ano = completa.slice(5, 10)
  return dataHoraDeBrasilia(agora.toISOString()).slice(5, 10) === ano ? completa.replace(ano, '') : completa
}

/** terça-feira, 10 de novembro */
export const dataPorExtenso = (data: Date) => format(data, "EEEE, d 'de' MMMM", { locale: ptBR })

/** nov. de 2026 */
export const mesAno = (iso: string) => format(parseISO(iso), "MMM 'de' yyyy", { locale: ptBR })

/** "07:00" vira "7h"; "13:30" vira "13h30" */
export function horaFalada(hhmm: string) {
  const [h = '0', m = '00'] = hhmm.split(':')
  return `${Number(h)}h${m === '00' ? '' : m}`
}

export const numero = (valor: number) => valor.toLocaleString('pt-BR')

/** 4,3 */
export const decimal = (valor: number) =>
  valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** NPS com sinal: +51, 0, −12 */
export const npsComSinal = (nps: number) => (nps > 0 ? `+${nps}` : nps < 0 ? `−${Math.abs(nps)}` : '0')

// O Intl.ListFormat só existe desde o Chromium 72. Sem ele (os navegadores das TVs mais antigas, que também
// carregam este arquivo), a lista sai montada à mão, com as mesmas partes: sem o teste, a tela da TV quebrava ao
// abrir, antes de desenhar qualquer coisa.
const conjuncao =
  typeof Intl.ListFormat === 'function'
    ? new Intl.ListFormat('pt-BR', { style: 'long', type: 'conjunction' })
    : null

type ParteDaLista = { type: 'element' | 'literal'; value: string }

/** As partes de "A, B e C", como o Intl.ListFormat as dá em português. */
function partesNaMao(nomes: readonly string[]): ParteDaLista[] {
  return nomes.flatMap((value, i): ParteDaLista[] => {
    const separador = i === nomes.length - 2 ? ' e ' : i < nomes.length - 2 ? ', ' : null
    return separador
      ? [
          { type: 'element', value },
          { type: 'literal', value: separador },
        ]
      : [{ type: 'element', value }]
  })
}

/**
 * "Raio-X, Laboratório e Internação" em partes: os nomes e os separadores. Assim a tela pode impedir a quebra
 * de linha dentro de um nome (o hífen de "Raio-X" quebraria).
 */
export const partesDaLista = (nomes: string[]) =>
  conjuncao ? conjuncao.formatToParts(nomes) : partesNaMao(nomes)

/** "Raio-X, Laboratório e Internação" */
export const listaPorExtenso = (nomes: readonly string[]) =>
  conjuncao
    ? conjuncao.format(nomes)
    : partesNaMao(nomes)
        .map((parte) => parte.value)
        .join('')

/** Máscara brasileira enquanto a pessoa digita: (51) 99999-0000 ou (51) 3333-0000. */
export function mascararTelefone(valor: string) {
  const d = valor.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  const corte = d.length === 11 ? 7 : 6
  return `(${d.slice(0, 2)}) ${d.slice(2, corte)}-${d.slice(corte)}`
}

/** "10/11", "semana de 09/11" ou "nov. de 2026", conforme a granularidade. */
export function rotuloDoPeriodo(periodo: string, granularidade: Granularidade, longo = false) {
  if (granularidade === 'MES') return mesAno(periodo)
  if (granularidade === 'SEMANA') return `${longo ? 'semana de ' : ''}${diaMes(periodo)}`
  return longo ? dataCurta(periodo) : diaMes(periodo)
}

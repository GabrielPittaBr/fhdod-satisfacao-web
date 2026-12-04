// Estado da pesquisa: uma sequência simples de etapas. Fica só na memória (useReducer),
// nunca em localStorage, sessionStorage ou URL: o próximo paciente não vê nada do anterior.
import type {
  Canal,
  Complemento,
  EnvioResposta,
  ItemEnvio,
  PerguntaPublica,
  PesquisaPublica,
  RespostaCriada,
} from '@/lib/api/tipos'

/** `motivo`: a caixa "Quer contar o que não foi bom?", depois da nota baixa numa pergunta de 1 a 5. */
export type Etapa =
  'abertura' | 'data' | 'turno' | 'pergunta' | 'motivo' | 'nps' | 'comentario' | 'contato' | 'agradecimento'
export type Comentario = NonNullable<Complemento['comentario']>

export interface EstadoFluxo {
  etapa: Etapa
  /** posição da pergunta atual */
  indice: number
  perguntaIds: number[]
  /** totem: data e turno já vêm prontos e as duas telas não aparecem */
  semDataTurno: boolean
  dataAtendimento: string | null
  turnoId: number | null
  /** perguntaId → resposta, com o motivo da nota baixa quando a pessoa escreveu. Pergunta pulada não entra aqui. */
  respostas: Record<number, ItemEnvio>
  /** perguntaId → até qual nota perguntar o motivo, como a API mandou; a pergunta sem motivo não entra aqui */
  limitesDoMotivo: Record<number, number>
  nps: number | null
  /** gerada no início de cada pesquisa e reaproveitada se o envio falhar */
  chaveIdempotencia: string
  /** o que a API devolveu ao gravar; a classificação vem pronta de lá */
  criada: RespostaCriada | null
  comentario: Comentario | null
  /** web: a última tela oferece o telefone a todos; no totem, só na avaliação baixa */
  telefoneSempre: boolean
}

export type AcaoFluxo =
  | { tipo: 'COMECAR'; atendimento?: { dataAtendimento: string; turnoId: number } }
  | { tipo: 'DEFINIR_DATA'; dataAtendimento: string }
  | { tipo: 'DEFINIR_TURNO'; turnoId: number }
  | { tipo: 'RESPONDER'; item: ItemEnvio }
  | { tipo: 'ESCREVER_MOTIVO'; motivo: string }
  | { tipo: 'CONTINUAR' }
  | { tipo: 'PULAR' }
  | { tipo: 'VOLTAR' }
  | { tipo: 'SELECIONAR_NPS'; nps: number }
  | { tipo: 'ENVIADA'; criada: RespostaCriada }
  | { tipo: 'COMENTAR'; comentario: Comentario | null }
  | { tipo: 'CONCLUIR' }
  | { tipo: 'REINICIAR'; chaveIdempotencia: string }

export const estadoInicial = (
  perguntaIds: number[],
  chaveIdempotencia: string,
  {
    telefoneSempre = false,
    limitesDoMotivo = {},
  }: { telefoneSempre?: boolean; limitesDoMotivo?: Record<number, number> } = {},
): EstadoFluxo => ({
  etapa: 'abertura',
  indice: 0,
  perguntaIds,
  semDataTurno: false,
  dataAtendimento: null,
  turnoId: null,
  respostas: {},
  limitesDoMotivo,
  nps: null,
  chaveIdempotencia,
  criada: null,
  comentario: null,
  telefoneSempre,
})

/**
 * Até qual nota cada pergunta pede o motivo: só as de 1 a 5 com o `motivo` que a API mandou. O front não decide o
 * que é nota ruim.
 */
export const limitesDoMotivo = (
  perguntas: Pick<PerguntaPublica, 'id' | 'tipo' | 'motivo'>[],
): Record<number, number> =>
  Object.fromEntries(
    perguntas.flatMap(({ id, tipo, motivo }) =>
      tipo === 'ESCALA_1_5' && motivo ? [[id, motivo.ateNota] as const] : [],
    ),
  )

/** A nota desta resposta abre a etapa do motivo? */
const pedeMotivo = (e: EstadoFluxo, item: ItemEnvio | undefined): boolean => {
  const limite = item ? e.limitesDoMotivo[item.perguntaId] : undefined
  return limite !== undefined && item?.valorNumero !== undefined && item.valorNumero <= limite
}

/** A resposta sem o motivo. */
const semMotivo = ({ motivo: _motivo, ...item }: ItemEnvio): ItemEnvio => item

/** O motivo sem os espaços das pontas; o que fica vazio sai. É assim que ele vai no envio. */
const motivoArrumado = (item: ItemEnvio): ItemEnvio => {
  const motivo = item.motivo?.trim()
  return motivo ? { ...item, motivo } : semMotivo(item)
}

/** Muda o motivo da resposta da pergunta atual. */
const mudarMotivo = (e: EstadoFluxo, arrumar: (item: ItemEnvio) => ItemEnvio): EstadoFluxo => {
  const id = e.perguntaIds[e.indice]!
  const atual = e.respostas[id]
  return atual ? { ...e, respostas: { ...e.respostas, [id]: arrumar(atual) } } : e
}

/**
 * Depois do comentário vem a tela do telefone? Na web, sempre; no totem, só quando a API classificou a avaliação
 * como baixa ou baixíssima. O front não decide o que é nota baixa: lê a classificação que veio da API.
 */
export const telefoneDepoisDoComentario = (e: EstadoFluxo): boolean =>
  e.telefoneSempre || (e.criada !== null && e.criada.classificacao !== 'NORMAL')

/** Vai para a pergunta pedida ou, se as perguntas acabaram, para a nota de recomendação. */
const irPara = (e: EstadoFluxo, indice: number): EstadoFluxo =>
  indice < e.perguntaIds.length
    ? { ...e, etapa: 'pergunta', indice }
    : { ...e, etapa: 'nps', indice: e.perguntaIds.length }

const antesDasPerguntas = (e: EstadoFluxo): EstadoFluxo => ({
  ...e,
  etapa: e.semDataTurno ? 'abertura' : 'turno',
})

export function redutor(e: EstadoFluxo, acao: AcaoFluxo): EstadoFluxo {
  switch (acao.tipo) {
    case 'COMECAR':
      if (e.etapa !== 'abertura') return e
      return acao.atendimento
        ? irPara({ ...e, ...acao.atendimento, semDataTurno: true }, 0)
        : { ...e, etapa: 'data' }

    case 'DEFINIR_DATA':
      return e.etapa === 'data' ? { ...e, dataAtendimento: acao.dataAtendimento, etapa: 'turno' } : e

    case 'DEFINIR_TURNO':
      return e.etapa === 'turno' ? irPara({ ...e, turnoId: acao.turnoId }, 0) : e

    case 'RESPONDER': {
      if (e.etapa !== 'pergunta' || acao.item.perguntaId !== e.perguntaIds[e.indice]) return e
      const item = semMotivo(acao.item)
      if (!pedeMotivo(e, item)) {
        // a nota acima do limite não tem motivo: o que foi escrito antes para esta pergunta sai
        return irPara({ ...e, respostas: { ...e.respostas, [item.perguntaId]: item } }, e.indice + 1)
      }
      // outra nota baixa na mesma pergunta mantém o que a pessoa já tinha escrito
      const anterior = e.respostas[item.perguntaId]?.motivo
      const comMotivo = anterior === undefined ? item : { ...item, motivo: anterior }
      return { ...e, etapa: 'motivo', respostas: { ...e.respostas, [item.perguntaId]: comMotivo } }
    }

    case 'ESCREVER_MOTIVO': {
      if (e.etapa !== 'motivo') return e
      return mudarMotivo(e, (item) => ({ ...item, motivo: acao.motivo }))
    }

    case 'CONTINUAR':
      // "Continuar" com a caixa vazia é o mesmo que pular: a nota fica, sem motivo
      return e.etapa === 'motivo' ? irPara(mudarMotivo(e, motivoArrumado), e.indice + 1) : e

    case 'PULAR': {
      // na etapa do motivo, pular deixa a nota e tira só o motivo
      if (e.etapa === 'motivo') return irPara(mudarMotivo(e, semMotivo), e.indice + 1)
      if (e.etapa !== 'pergunta') return e
      // pular também descarta uma resposta dada antes: pergunta pulada não vai no envio
      const { [e.perguntaIds[e.indice]!]: _pulada, ...respostas } = e.respostas
      return irPara({ ...e, respostas }, e.indice + 1)
    }

    case 'VOLTAR':
      if (e.etapa === 'data') return { ...e, etapa: 'abertura' }
      if (e.etapa === 'turno') return { ...e, etapa: 'data' }
      // do motivo, volta aos rostinhos da mesma pergunta, para trocar a nota; o texto fica guardado
      if (e.etapa === 'motivo') return { ...mudarMotivo(e, motivoArrumado), etapa: 'pergunta' }
      if (e.etapa === 'pergunta' || e.etapa === 'nps') {
        if (e.indice === 0) return antesDasPerguntas(e)
        // a pergunta anterior teve a etapa do motivo: voltar passa por ela de novo, com o texto escrito
        const anterior = e.respostas[e.perguntaIds[e.indice - 1]!]
        return pedeMotivo(e, anterior)
          ? { ...e, etapa: 'motivo', indice: e.indice - 1 }
          : irPara(e, e.indice - 1)
      }
      // depois do envio só dá para voltar do telefone ao comentário
      if (e.etapa === 'contato') return { ...e, etapa: 'comentario' }
      return e

    case 'SELECIONAR_NPS':
      return e.etapa === 'nps' && Number.isInteger(acao.nps) && acao.nps >= 0 && acao.nps <= 10
        ? { ...e, nps: acao.nps }
        : e

    case 'ENVIADA':
      // só existe complemento depois que a nota foi gravada
      return e.etapa === 'nps' && e.nps !== null ? { ...e, criada: acao.criada, etapa: 'comentario' } : e

    case 'COMENTAR':
      // guarda o comentário e oferece o retorno por telefone, que vai junto com ele na mesma chamada
      return e.etapa === 'comentario' && e.criada && telefoneDepoisDoComentario(e)
        ? { ...e, comentario: acao.comentario, etapa: 'contato' }
        : e

    case 'CONCLUIR':
      return e.criada ? { ...e, etapa: 'agradecimento' } : e

    case 'REINICIAR':
      return estadoInicial(e.perguntaIds, acao.chaveIdempotencia, {
        telefoneSempre: e.telefoneSempre,
        limitesDoMotivo: e.limitesDoMotivo,
      })
  }
}

/**
 * Corpo do envio. Sem a nota de recomendação não há envio: é a única resposta obrigatória.
 * `site` é o que estiver no campo isca: vazio para pessoas; preenchido, a API recusa o envio.
 */
export function montarEnvio(e: EstadoFluxo, canal: Canal, site = ''): EnvioResposta | null {
  if (e.nps === null || e.dataAtendimento === null || e.turnoId === null) return null
  return {
    chaveIdempotencia: e.chaveIdempotencia,
    canal,
    dataAtendimento: e.dataAtendimento,
    turnoId: e.turnoId,
    itens: itensDoEnvio(e, e.perguntaIds),
    nps: e.nps,
    site,
  }
}

/** As respostas destas perguntas, na ordem delas, cada uma com o motivo arrumado (ou sem ele). */
export const itensDoEnvio = (e: EstadoFluxo, perguntaIds: number[]): ItemEnvio[] =>
  perguntaIds.flatMap((id) => {
    const item = e.respostas[id]
    return item ? [motivoArrumado(item)] : []
  })

/** Proporção já percorrida (0 a 1), sem revelar quantas perguntas existem. A etapa do motivo não conta. */
export function progresso(e: EstadoFluxo): number {
  const antes = e.semDataTurno ? 0 : 2
  const total = antes + e.perguntaIds.length + 1
  if (e.criada) return 1
  if (e.etapa === 'abertura' || e.etapa === 'data') return 0
  if (e.etapa === 'turno') return 1 / total
  return (antes + e.indice) / total
}

/** Totem: o turno em andamento agora, inclusive o que atravessa a meia-noite. */
export function turnoDoHorario(
  turnos: Pick<PesquisaPublica['turnos'][number], 'id' | 'horaInicio' | 'horaFim'>[],
  agora: Date,
): number {
  const emMinutos = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))
  const minuto = agora.getHours() * 60 + agora.getMinutes()
  const atual = turnos.find((t) => {
    const inicio = emMinutos(t.horaInicio)
    const fim = emMinutos(t.horaFim)
    return inicio < fim ? minuto >= inicio && minuto < fim : minuto >= inicio || minuto < fim
  })
  return (atual ?? turnos[0])?.id ?? 0
}

/** crypto.randomUUID() só existe em HTTPS ou localhost; o plano B monta um UUID v4 na mão. */
export function novaChave(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6]! & 0x0f) | 0x40
  bytes[8] = (bytes[8]! & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

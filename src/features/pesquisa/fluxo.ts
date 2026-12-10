// Estado da pesquisa: uma sequência simples de etapas. Fica só na memória (useReducer),
// nunca em localStorage, sessionStorage ou URL: o próximo paciente não vê nada do anterior.
// Cada resposta é gravada na hora (`gravacao.ts`): o estado guarda também o que a API já tem.
import type {
  Canal,
  Complemento,
  EnvioResposta,
  ItemEnvio,
  PerguntaPublica,
  PesquisaPublica,
  RespostaCriada,
} from '@/lib/api/tipos'
import { isoDoDia } from '@/lib/format'
import {
  aposFalhar,
  aposGravar,
  descartar,
  nasceuComOutroAtendimento,
  proximaGravacao,
  tudoGravado,
  type Avaliacao,
  type EntradaDaGravacao,
  type EstadoDaGravacao,
  type Gravacao,
} from './gravacao'

/** `motivo`: a caixa "Quer contar o que não foi bom?", depois da nota baixa numa pergunta de 1 a 5. */
export type Etapa =
  'abertura' | 'data' | 'turno' | 'pergunta' | 'motivo' | 'nps' | 'comentario' | 'contato' | 'agradecimento'
export type Comentario = NonNullable<Complemento['comentario']>

export interface EstadoFluxo extends EstadoDaGravacao {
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
  /** gerada no início de cada pesquisa: cria a avaliação na primeira resposta e volta no envio com tudo */
  chaveIdempotencia: string
  /** a pessoa confirmou a nota: a gravação dela está na fila ou a caminho */
  enviando: boolean
  /** o campo isca, como estava ao confirmar a nota */
  isca: string
  /** o que a API devolveu ao gravar a nota; a classificação vem pronta de lá */
  criada: RespostaCriada | null
  comentario: Comentario | null
  /** web: a última tela oferece o telefone a todos; no totem, só na avaliação baixa */
  telefoneSempre: boolean
}

/** O dia e o turno do atendimento. */
export interface Atendimento {
  dataAtendimento: string
  turnoId: number
}

export type AcaoFluxo =
  | { tipo: 'COMECAR'; atendimento?: Atendimento }
  | { tipo: 'DEFINIR_DATA'; dataAtendimento: string }
  | { tipo: 'DEFINIR_TURNO'; turnoId: number }
  | { tipo: 'RESPONDER'; item: ItemEnvio }
  | { tipo: 'ESCREVER_MOTIVO'; motivo: string }
  | { tipo: 'CONTINUAR' }
  | { tipo: 'PULAR' }
  | { tipo: 'VOLTAR' }
  | { tipo: 'SELECIONAR_NPS'; nps: number }
  /** a API confirmou uma gravação; na criação, com o id e o token da avaliação */
  | { tipo: 'GRAVADA'; gravacao: Gravacao; avaliacao?: Avaliacao }
  /** uma gravação não deu certo, depois das novas tentativas; `tokenRecusado` no 401 */
  | { tipo: 'GRAVACAO_FALHOU'; gravacao: Gravacao; tokenRecusado: boolean }
  /** a avaliação do setor nasceu com outro dia ou turno: fica para trás, e o setor ganha a `chave` nova */
  | { tipo: 'RECOMECAR_GRAVACAO'; slug: string; chave: string }
  /** a pessoa confirmou a nota; `isca` é o que estiver no campo isca */
  | { tipo: 'ENVIAR'; isca: string }
  | { tipo: 'ENVIADA'; criada: RespostaCriada }
  | { tipo: 'ENVIO_FALHOU' }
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
  gravados: {},
  descartados: [],
  enviando: false,
  isca: '',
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
      // com a nota a caminho, a pessoa espera a resposta da API na mesma tela
      if (e.enviando) return e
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
      return e.etapa === 'nps' && !e.enviando && Number.isInteger(acao.nps) && acao.nps >= 0 && acao.nps <= 10
        ? { ...e, nps: acao.nps }
        : e

    case 'GRAVADA':
      // a criação só vale com a chave desta pesquisa: a da pesquisa anterior (totem) não muda nada
      return acao.gravacao.tipo === 'criar' && acao.gravacao.chave !== e.chaveIdempotencia
        ? e
        : aposGravar(e, acao.gravacao, acao.avaliacao)

    case 'GRAVACAO_FALHOU':
      return aposFalhar(e, acao.gravacao, acao.tokenRecusado)

    case 'RECOMECAR_GRAVACAO':
      return nasceuComOutroAtendimento(e.gravados[acao.slug], e.dataAtendimento, e.turnoId)
        ? { ...descartar(e, acao.slug), chaveIdempotencia: acao.chave }
        : e

    case 'ENVIAR':
      return e.etapa === 'nps' && e.nps !== null && !e.enviando && !e.criada
        ? { ...e, enviando: true, isca: acao.isca }
        : e

    case 'ENVIADA':
      // só existe complemento depois que a nota foi gravada
      return e.etapa === 'nps' && e.nps !== null
        ? { ...e, criada: acao.criada, enviando: false, etapa: 'comentario' }
        : e

    case 'ENVIO_FALHOU':
      return { ...e, enviando: false }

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
 * Corpo do envio com tudo de uma vez: a criação com a nota, quando a pessoa pulou todas as perguntas, ou o reenvio
 * pela mesma chave, quando uma gravação no meio não deu certo. Sem a nota de recomendação não há envio: é a única
 * resposta obrigatória. `site` é o que estiver no campo isca: vazio para pessoas; preenchido, a API recusa o envio.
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

/**
 * As respostas como devem ficar na API agora. Na etapa do motivo, a nota tocada já vale, mas o texto não vai a
 * cada letra: fica o último motivo gravado, até a pessoa continuar, pular ou voltar.
 */
export function respostasParaGravar(e: EstadoFluxo): Record<number, ItemEnvio> {
  const escrevendo = e.etapa === 'motivo' ? e.perguntaIds[e.indice] : undefined
  return Object.fromEntries(
    Object.values(e.respostas).map((item) => {
      if (item.perguntaId !== escrevendo) return [item.perguntaId, motivoArrumado(item)] as const
      const gravado = Object.values(e.gravados).find((g) => item.perguntaId in g.itens)
      const motivo = gravado?.itens[item.perguntaId]?.motivo
      return [item.perguntaId, motivo ? { ...semMotivo(item), motivo } : semMotivo(item)] as const
    }),
  )
}

/** O que a gravação do setor precisa saber do estado. Depois da nota, as respostas não mudam mais na API. */
export const entradaDaGravacao = (
  e: EstadoFluxo,
  setores: EntradaDaGravacao['setores'],
  chaves: Record<string, string>,
): EntradaDaGravacao => ({
  setores: e.criada ? [] : setores,
  chaves,
  respostas: respostasParaGravar(e),
  gravados: e.gravados,
  descartados: e.descartados,
  dataAtendimento: e.dataAtendimento,
  turnoId: e.turnoId,
})

const entradaDoSetor = (e: EstadoFluxo, slug: string) =>
  entradaDaGravacao(e, [{ slug, perguntaIds: e.perguntaIds }], { [slug]: e.chaveIdempotencia })

/** A próxima gravação da pesquisa de um setor, ou `null` quando a API já tem tudo. */
export const proximaGravacaoDoSetor = (e: EstadoFluxo, slug: string): Gravacao | null =>
  proximaGravacao(entradaDoSetor(e, slug))

/**
 * Como a nota vai: pelo `PUT` da nota (`nota`), quando a avaliação existe e a API já tem todas as respostas; se não,
 * pelo envio com tudo de uma vez (`corpo`), que cria a avaliação ou a completa pela mesma chave. O envio com tudo
 * também é o plano B do `PUT`. Com o campo isca preenchido, vai sempre o envio com tudo, que a API recusa.
 */
export interface Conclusao {
  corpo: EnvioResposta
  nota: { id: number; token: string; nps: number } | null
}

export function montarConclusao(e: EstadoFluxo, slug: string, canal: Canal): Conclusao | null {
  const corpo = montarEnvio(e, canal, e.isca)
  if (!corpo || e.nps === null) return null
  const gravado = e.gravados[slug]
  const token = gravado?.token
  const emDia = gravado && token && !e.isca && tudoGravado(entradaDoSetor(e, slug))
  return { corpo, nota: emDia ? { id: gravado.id, token, nps: e.nps } : null }
}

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

/** Totem: a data de hoje e o turno da hora, no lugar das duas telas. Na web, nada: quem diz é a pessoa. */
export const atendimentoDoCanal = (
  canal: Canal,
  turnos: PesquisaPublica['turnos'],
  agora = new Date(),
): Atendimento | undefined =>
  canal === 'TOTEM' ? { dataAtendimento: isoDoDia(agora), turnoId: turnoDoHorario(turnos, agora) } : undefined

/**
 * Totem: há uma avaliação no meio? De "Começar" até o agradecimento, e também na abertura, quando a pessoa voltou da
 * primeira pergunta: as respostas dela continuam na memória até o reinício.
 */
export const emAndamento = (e: EstadoFluxo): boolean =>
  e.etapa === 'abertura' ? e.semDataTurno : e.etapa !== 'agradecimento'

/** crypto.randomUUID() só existe em HTTPS ou localhost; o plano B monta um UUID v4 na mão. */
export function novaChave(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6]! & 0x0f) | 0x40
  bytes[8] = (bytes[8]! & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

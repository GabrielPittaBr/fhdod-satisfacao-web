// Estado da pesquisa geral (/avaliar e /totem): a pessoa escolhe os setores e responde as perguntas de cada um, um setor
// depois do outro. As etapas são as da pesquisa de um setor: este redutor embrulha o de fluxo.ts e cuida só do
// que é da escolha dos setores. Fica só na memória, como o fluxo de um setor.
// A avaliação de cada setor nasce na primeira resposta dele (`gravacao.ts`), e a nota vai para todos de uma vez.
import type { Canal, EnvioGeral, RespostaCriada, RespostaCriadaDoSetor } from '@/lib/api/tipos'
import {
  entradaDaGravacao,
  estadoInicial,
  itensDoEnvio,
  redutor,
  type AcaoFluxo,
  type Atendimento,
  type EstadoFluxo,
} from './fluxo'
import { aposGravar, descartar, nasceuComOutroAtendimento, proximaGravacao, type Gravacao } from './gravacao'

/** Um setor escolhido e as perguntas dele, na ordem da pesquisa. */
export interface SetorEscolhido {
  slug: string
  perguntaIds: number[]
}

export interface EstadoGeral {
  /** etapas, respostas e nota, como na pesquisa de um setor; `criada` é a avaliação que recebe o complemento */
  base: EstadoFluxo
  /** os setores escolhidos, na ordem dos toques: as perguntas vêm nessa ordem */
  setores: SetorEscolhido[]
  /**
   * uma chave por setor escolhido: cria a avaliação dele na primeira resposta e volta no envio da nota. É a mesma
   * em cada nova tentativa e se a pessoa volta e muda a escolha sem tirar o setor
   */
  chaves: Record<string, string>
  /** criada no começo: vai em cada criação e na nota, para a pesquisa geral contar uma vez no limite por IP */
  chaveDaPesquisaGeral: string
  /** o que a API gravou em cada setor, na ordem da escolha */
  enviadas: RespostaCriadaDoSetor[]
  /** o setor da avaliação que recebe o comentário e o telefone */
  alvo: string | null
}

export type AcaoGeral =
  | AcaoFluxo
  | {
      tipo: 'ESCOLHER_SETORES'
      setores: SetorEscolhido[]
      chaves: Record<string, string>
      /** totem: a data e o turno já vêm prontos, e as duas telas não aparecem */
      atendimento?: Atendimento
    }
  | { tipo: 'ENVIADAS'; enviadas: RespostaCriadaDoSetor[] }
  | { tipo: 'ESCOLHER_ALVO'; slug: string }

// Na pesquisa geral cada setor tem a sua chave (`chaves`): a chave única do fluxo de um setor fica vazia.
// `limitesDoMotivo`: os das perguntas de todos os setores, para a etapa do motivo (`limitesDoMotivo`, em fluxo.ts).
// `telefoneSempre`: na web, o telefone é oferecido a todos; no totem, só na avaliação baixa.
export const estadoInicialGeral = (
  limitesDoMotivo: Record<number, number> = {},
  chaveDaPesquisaGeral = '',
  telefoneSempre = true,
): EstadoGeral => ({
  base: estadoInicial([], '', { telefoneSempre, limitesDoMotivo }),
  setores: [],
  chaves: {},
  chaveDaPesquisaGeral,
  enviadas: [],
  alvo: null,
})

/**
 * A avaliação que recebe o comentário e o telefone, se a pessoa não escolher outra: a do primeiro setor que a API
 * classificou como baixo, que é onde algo deu errado, ou a do primeiro setor escolhido.
 */
export const alvoPadrao = (enviadas: RespostaCriadaDoSetor[]): RespostaCriadaDoSetor | undefined =>
  enviadas.find(({ classificacao }) => classificacao !== 'NORMAL') ?? enviadas[0]

const semSetor = ({ slug: _slug, ...criada }: RespostaCriadaDoSetor): RespostaCriada => criada

export function redutorGeral(e: EstadoGeral, acao: AcaoGeral): EstadoGeral {
  switch (acao.tipo) {
    case 'ESCOLHER_SETORES': {
      if (e.base.etapa !== 'abertura' || acao.setores.length === 0) return e
      const perguntaIds = acao.setores.flatMap(({ perguntaIds }) => perguntaIds)
      // as respostas de um setor que saiu da escolha saem junto com ele
      const respostas = Object.fromEntries(
        perguntaIds.flatMap((id) => {
          const resposta = e.base.respostas[id]
          return resposta ? [[id, resposta] as const] : []
        }),
      )
      // a avaliação de um setor que saiu da escolha fica para trás: as respostas dela saem da API
      const escolhidos = new Set(acao.setores.map(({ slug }) => slug))
      const base = Object.keys(e.base.gravados)
        .filter((slug) => !escolhidos.has(slug))
        .reduce(descartar, e.base)
      return {
        ...e,
        setores: acao.setores,
        chaves: acao.chaves,
        base: redutor(
          { ...base, perguntaIds, respostas, indice: 0 },
          { tipo: 'COMECAR', atendimento: acao.atendimento },
        ),
      }
    }

    case 'GRAVADA': {
      // a criação só vale com a chave que o setor tem agora
      const { gravacao } = acao
      if (gravacao.tipo === 'criar' && e.chaves[gravacao.slug] !== gravacao.chave) return e
      return { ...e, base: aposGravar(e.base, gravacao, acao.avaliacao) }
    }

    case 'RECOMECAR_GRAVACAO': {
      if (!nasceuComOutroAtendimento(e.base.gravados[acao.slug], e.base.dataAtendimento, e.base.turnoId))
        return e
      return { ...e, base: descartar(e.base, acao.slug), chaves: { ...e.chaves, [acao.slug]: acao.chave } }
    }

    case 'ENVIADAS': {
      const alvo = alvoPadrao(acao.enviadas)
      if (!alvo) return e
      const base = redutor(e.base, { tipo: 'ENVIADA', criada: semSetor(alvo) })
      return base === e.base ? e : { ...e, base, enviadas: acao.enviadas, alvo: alvo.slug }
    }

    case 'ESCOLHER_ALVO': {
      const alvo = e.enviadas.find(({ slug }) => slug === acao.slug)
      if (!alvo || e.base.etapa !== 'comentario') return e
      return { ...e, alvo: alvo.slug, base: { ...e.base, criada: semSetor(alvo) } }
    }

    case 'REINICIAR':
      return estadoInicialGeral(e.base.limitesDoMotivo, acao.chaveIdempotencia, e.base.telefoneSempre)

    default: {
      const base = redutor(e.base, acao)
      return base === e.base ? e : { ...e, base }
    }
  }
}

/**
 * Corpo do envio geral, na nota: a nota, a data e o turno valem para todos os setores, e cada setor leva a sua chave
 * e as respostas das perguntas dele. A API conclui pela chave as avaliações que já nasceram e cria as dos setores
 * sem resposta; como o envio leva todas as respostas, o que não gravou no meio vai junto. Sem a nota não há envio.
 * `site` é o que estiver no campo isca.
 */
export function montarEnvioGeral(e: EstadoGeral, canal: Canal, site = e.base.isca): EnvioGeral | null {
  const { nps, dataAtendimento, turnoId } = e.base
  if (nps === null || dataAtendimento === null || turnoId === null || e.setores.length === 0) return null
  const setores: EnvioGeral['setores'] = []
  for (const { slug, perguntaIds } of e.setores) {
    const chaveIdempotencia = e.chaves[slug]
    if (!chaveIdempotencia) return null
    setores.push({ slug, chaveIdempotencia, itens: itensDoEnvio(e.base, perguntaIds) })
  }
  const geral = e.chaveDaPesquisaGeral ? { chaveDaPesquisaGeral: e.chaveDaPesquisaGeral } : {}
  return { canal, dataAtendimento, turnoId, nps, ...geral, site, setores }
}

/** A próxima gravação da pesquisa geral, ou `null` quando a API já tem tudo. Depois da nota, só a limpeza. */
export const proximaGravacaoGeral = (e: EstadoGeral): Gravacao | null =>
  proximaGravacao(entradaDaGravacao(e.base, e.setores, e.chaves))

/**
 * O setor da pergunta na tela, também na etapa do motivo dela: a posição dele na escolha (1, 2, 3) e se esta é a
 * primeira pergunta dele (na etapa do motivo, nunca: o setor já entrou).
 */
export function setorDaPergunta(e: EstadoGeral): { slug: string; ordem: number; primeira: boolean } | null {
  if (e.base.etapa !== 'pergunta' && e.base.etapa !== 'motivo') return null
  const id = e.base.perguntaIds[e.base.indice]
  if (id === undefined) return null
  const posicao = e.setores.findIndex(({ perguntaIds }) => perguntaIds.includes(id))
  const setor = e.setores[posicao]
  const primeira = e.base.etapa === 'pergunta' && setor?.perguntaIds[0] === id
  return setor ? { slug: setor.slug, ordem: posicao + 1, primeira } : null
}

/** Algum setor foi classificado como baixo pela API? Decide a pergunta do comentário, que vale para a visita toda. */
export const algumaBaixa = (e: EstadoGeral): boolean =>
  e.enviadas.some(({ classificacao }) => classificacao !== 'NORMAL')

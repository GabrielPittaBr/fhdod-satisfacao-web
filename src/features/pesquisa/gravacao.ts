// Gravação de cada resposta na hora: o que a API já tem de cada setor e a próxima gravação que falta. Tudo aqui é
// conta pura, sobre o estado do fluxo; quem chama a API é o `useGravacao`, uma gravação de cada vez. O id e o token
// de cada avaliação ficam só na memória, no estado do fluxo, como as chaves: nada vai para o navegador.
import type { ItemEnvio } from '@/lib/api/tipos'

/** O id da avaliação na API e o token dela, que grava as próximas respostas, a nota e o complemento. */
export interface Avaliacao {
  id: number
  token: string
}

/** O que a API tem de um setor, desde a primeira resposta dele. */
export interface Gravado {
  id: number
  /** `null` depois que a API recusou o token (30 minutos sem gravar): a próxima gravação pede outro */
  token: string | null
  /** o dia e o turno com que a avaliação nasceu: a API não os troca depois */
  dataAtendimento: string
  turnoId: number
  /** perguntaId → a resposta que a API confirmou */
  itens: Record<number, ItemEnvio>
}

/**
 * Uma avaliação deixada para trás, porque a pessoa voltou e trocou o dia ou o turno, ou tirou o setor da escolha:
 * as respostas que ela tem saem, uma de cada vez, para não contarem duas vezes nem no setor errado.
 */
export interface Descartado extends Avaliacao {
  perguntaIds: number[]
}

/** O que já foi gravado, no estado do fluxo. */
export interface EstadoDaGravacao {
  /** slug do setor → a avaliação dele na API */
  gravados: Record<string, Gravado>
  descartados: Descartado[]
}

/** Um setor da pesquisa e as perguntas dele, na ordem em que aparecem. */
export interface SetorDaGravacao {
  slug: string
  perguntaIds: number[]
}

export type Gravacao =
  /**
   * A primeira resposta do setor cria a avaliação, com as respostas que já houver. Também serve para pedir um token
   * novo: a mesma chave devolve a mesma avaliação, com as respostas do pedido trocando as gravadas.
   */
  | {
      tipo: 'criar'
      slug: string
      chave: string
      dataAtendimento: string
      turnoId: number
      itens: ItemEnvio[]
    }
  /** Grava ou troca a resposta de uma pergunta. */
  | { tipo: 'gravar'; avaliacao: Avaliacao; item: ItemEnvio }
  /** Apaga a resposta de uma pergunta: a pessoa voltou e pulou, ou a avaliação foi deixada para trás. */
  | { tipo: 'apagar'; avaliacao: Avaliacao; perguntaId: number }
  /**
   * A avaliação do setor nasceu com outro dia ou turno, e a API não os troca. Não chama a API: ela é deixada para
   * trás, e o setor ganha outra chave, para nascer de novo com o dia e o turno certos.
   */
  | { tipo: 'recomecar'; slug: string }

export interface EntradaDaGravacao extends EstadoDaGravacao {
  /** os setores que ainda gravam respostas; depois da nota, nenhum */
  setores: SetorDaGravacao[]
  /** slug → a chave de idempotência da avaliação do setor */
  chaves: Record<string, string>
  /** perguntaId → a resposta como ela deve ficar na API agora; a pergunta pulada não entra */
  respostas: Record<number, ItemEnvio>
  dataAtendimento: string | null
  turnoId: number | null
}

/** As duas respostas são a mesma? */
export const mesmaResposta = (a: ItemEnvio | undefined, b: ItemEnvio | undefined): boolean =>
  a === b ||
  (a !== undefined &&
    b !== undefined &&
    a.perguntaId === b.perguntaId &&
    a.valorNumero === b.valorNumero &&
    a.valorTexto === b.valorTexto &&
    a.motivo === b.motivo)

/**
 * A próxima gravação, ou `null` quando a API já tem tudo. Cada setor, na ordem da pesquisa: primeiro a criação, e
 * só depois as respostas seguintes, cada uma com o valor que está na tela agora, para uma resposta antiga nunca
 * sobrescrever a nova. As avaliações deixadas para trás vêm por último.
 */
export function proximaGravacao(e: EntradaDaGravacao): Gravacao | null {
  const { dataAtendimento, turnoId } = e
  if (dataAtendimento !== null && turnoId !== null) {
    for (const { slug, perguntaIds } of e.setores) {
      const proxima = doSetor(e, slug, perguntaIds, dataAtendimento, turnoId)
      if (proxima) return proxima
    }
  }
  const descartado = e.descartados[0]
  const perguntaId = descartado?.perguntaIds[0]
  return descartado && perguntaId !== undefined
    ? { tipo: 'apagar', avaliacao: { id: descartado.id, token: descartado.token }, perguntaId }
    : null
}

function doSetor(
  e: EntradaDaGravacao,
  slug: string,
  perguntaIds: number[],
  dataAtendimento: string,
  turnoId: number,
): Gravacao | null {
  const itens = perguntaIds.flatMap((id) => (e.respostas[id] ? [e.respostas[id]] : []))
  const gravado = e.gravados[slug]
  const chave = e.chaves[slug]
  const criar = (): Gravacao | null =>
    itens.length > 0 && chave ? { tipo: 'criar', slug, chave, dataAtendimento, turnoId, itens } : null

  if (!gravado) return criar()
  if (gravado.dataAtendimento !== dataAtendimento || gravado.turnoId !== turnoId) {
    return { tipo: 'recomecar', slug }
  }
  // sem token, só a criação com a mesma chave grava de novo; sem resposta para mandar, fica para a nota
  if (gravado.token === null) return criar()
  const avaliacao = { id: gravado.id, token: gravado.token }
  const mudou = itens.find((item) => !mesmaResposta(item, gravado.itens[item.perguntaId]))
  if (mudou) return { tipo: 'gravar', avaliacao, item: mudou }
  const pulada = Object.keys(gravado.itens)
    .map(Number)
    .find((id) => !e.respostas[id])
  return pulada === undefined ? null : { tipo: 'apagar', avaliacao, perguntaId: pulada }
}

/** A API já tem tudo o que a pessoa respondeu nestes setores? As avaliações deixadas para trás não contam. */
export const tudoGravado = (e: EntradaDaGravacao): boolean =>
  proximaGravacao({ ...e, descartados: [] }) === null

/** Muda o gravado da avaliação `id`, onde quer que ele esteja. */
function mudarGravado(
  e: EstadoDaGravacao,
  id: number,
  mudar: (gravado: Gravado) => Gravado,
): Record<string, Gravado> {
  const slug = Object.keys(e.gravados).find((s) => e.gravados[s]!.id === id)
  return slug === undefined ? e.gravados : { ...e.gravados, [slug]: mudar(e.gravados[slug]!) }
}

/** Muda as perguntas de uma avaliação deixada para trás; a que fica sem nenhuma sai da lista. */
function mudarDescartado(
  e: EstadoDaGravacao,
  id: number,
  mudar: (perguntaIds: number[]) => number[],
): Descartado[] {
  return e.descartados.flatMap((d) => {
    if (d.id !== id) return [d]
    const perguntaIds = mudar(d.perguntaIds)
    return perguntaIds.length > 0 ? [{ ...d, perguntaIds }] : []
  })
}

/**
 * O que muda depois que a API confirmou a gravação. Na criação, `avaliacao` é o que ela devolveu; quem chama
 * confere antes que a chave ainda é a do setor (a pesquisa pode ter recomeçado no meio do caminho).
 */
export function aposGravar<E extends EstadoDaGravacao>(e: E, g: Gravacao, avaliacao?: Avaliacao): E {
  switch (g.tipo) {
    case 'criar': {
      if (!avaliacao) return e
      const anterior = e.gravados[g.slug]
      const itens = Object.fromEntries(g.itens.map((item) => [item.perguntaId, item] as const))
      const gravado: Gravado = {
        ...avaliacao,
        dataAtendimento: g.dataAtendimento,
        turnoId: g.turnoId,
        // pela mesma chave, as respostas do pedido trocam as gravadas, e as outras ficam
        itens: anterior?.id === avaliacao.id ? { ...anterior.itens, ...itens } : itens,
      }
      return { ...e, gravados: { ...e.gravados, [g.slug]: gravado } }
    }
    case 'gravar': {
      const { id } = g.avaliacao
      const { perguntaId } = g.item
      return {
        ...e,
        gravados: mudarGravado(e, id, (gravado) => ({
          ...gravado,
          itens: { ...gravado.itens, [perguntaId]: g.item },
        })),
        // a avaliação foi deixada para trás enquanto a resposta ia: ela também sai
        descartados: mudarDescartado(e, id, (ids) => (ids.includes(perguntaId) ? ids : [...ids, perguntaId])),
      }
    }
    case 'apagar': {
      const { id } = g.avaliacao
      return {
        ...e,
        gravados: mudarGravado(e, id, (gravado) => {
          const { [g.perguntaId]: _apagada, ...itens } = gravado.itens
          return { ...gravado, itens }
        }),
        descartados: mudarDescartado(e, id, (ids) => ids.filter((outra) => outra !== g.perguntaId)),
      }
    }
    case 'recomecar':
      return e
  }
}

/**
 * O que muda quando uma gravação não deu certo, depois das novas tentativas. A resposta continua diferente do que
 * a API tem, e a nota a leva no envio com tudo de uma vez. Token recusado: a próxima gravação pede outro. Numa
 * avaliação deixada para trás, desiste dela: o que ficou lá não muda o que a pessoa respondeu agora.
 */
export function aposFalhar<E extends EstadoDaGravacao>(e: E, g: Gravacao, tokenRecusado: boolean): E {
  if (g.tipo !== 'gravar' && g.tipo !== 'apagar') return e
  const { id } = g.avaliacao
  if (e.descartados.some((d) => d.id === id)) {
    return { ...e, descartados: e.descartados.filter((d) => d.id !== id) }
  }
  return tokenRecusado
    ? { ...e, gravados: mudarGravado(e, id, (gravado) => ({ ...gravado, token: null })) }
    : e
}

/** Deixa para trás a avaliação do setor: as respostas que ela tem vão sair. Sem token, não há como apagá-las. */
export function descartar<E extends EstadoDaGravacao>(e: E, slug: string): E {
  const gravado = e.gravados[slug]
  if (!gravado) return e
  const { [slug]: _deixado, ...gravados } = e.gravados
  const perguntaIds = Object.keys(gravado.itens).map(Number)
  const descartado =
    gravado.token !== null && perguntaIds.length > 0
      ? [{ id: gravado.id, token: gravado.token, perguntaIds }]
      : []
  return { ...e, gravados, descartados: [...e.descartados, ...descartado] }
}

/** A avaliação do setor nasceu com outro dia ou turno? */
export const nasceuComOutroAtendimento = (
  gravado: Gravado | undefined,
  dataAtendimento: string | null,
  turnoId: number | null,
): boolean =>
  gravado !== undefined && (gravado.dataAtendimento !== dataAtendimento || gravado.turnoId !== turnoId)
